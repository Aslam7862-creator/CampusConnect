from typing import Optional
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel

from .auth import require_user
from .supabase_client import get_admin_client, supabase

router = APIRouter(prefix="/api", tags=["CampusConnect API"])


class RegistrationRequest(BaseModel):
    event_id: UUID


@router.get("/events", summary="Browse all campus events")
def list_events(search: Optional[str] = Query(default=None, max_length=100)):
    query = (
        supabase.table("events")
        .select("id, title, capacity, status, organizer_id")
        .eq("status", "open")
    )
    if search:
        query = query.ilike("title", f"%{search}%")

    return query.execute().data


@router.get("/events/{event_id}", summary="Get single event details")
def get_event_details(event_id: UUID):
    event_id_string = str(event_id)
    event_result = (
        supabase.table("events")
        .select("*")
        .eq("id", event_id_string)
        .execute()
    )
    if not event_result.data:
        raise HTTPException(status_code=404, detail="Event not found")

    event = event_result.data[0]
    registration_count = (
        get_admin_client()
        .table("registrations")
        .select("id", count="exact")
        .eq("event_id", event_id_string)
        .execute()
    )
    booked_count = registration_count.count or 0

    return {
        **event,
        "booked_seats": booked_count,
        "seats_left": max(0, event["capacity"] - booked_count),
    }


@router.post(
    "/registrations",
    status_code=status.HTTP_201_CREATED,
    summary="Register the authenticated student for an event",
)
def register_for_event(
    payload: RegistrationRequest,
    user: dict = Depends(require_user),
):
    if user["role"] != "student":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only students can register for events.",
        )

    result = (
        get_admin_client()
        .rpc(
            "register_for_event",
            {
                "p_event_id": str(payload.event_id),
                "p_user_id": user["id"],
            },
        )
        .execute()
        .data
    )

    if not isinstance(result, dict):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="The registration service returned an invalid response.",
        )

    result_status = result.get("status")
    if result_status == "NOT_FOUND":
        raise HTTPException(status_code=404, detail="Event not found")
    if result_status == "EVENT_CLOSED":
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Event is closed for registration.",
        )
    if result_status == "DUPLICATE":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="DUPLICATE_REGISTRATION",
        )
    if result_status == "EVENT_FULL":
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="EVENT_FULL",
        )
    if result_status != "REGISTERED" or not result.get("registration_id"):
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="The registration could not be completed.",
        )

    return {
        "id": result["registration_id"],
        "event_id": str(payload.event_id),
        "status": "REGISTERED",
    }


@router.get(
    "/me/registrations",
    summary="Get registrations for the authenticated user",
)
def get_my_registrations(user: dict = Depends(require_user)):
    response = (
        get_admin_client()
        .table("registrations")
        .select("id, created_at, events(id, title, capacity, status)")
        .eq("user_id", user["id"])
        .execute()
    )
    return response.data


@router.get(
    "/events/{event_id}/registrations",
    summary="View attendees for an event owned by the authenticated organizer",
)
def get_event_attendees(
    event_id: UUID,
    user: dict = Depends(require_user),
):
    if user["role"] != "organizer":
        raise HTTPException(status_code=403, detail="Organizer access is required.")

    event_result = (
        get_admin_client()
        .table("events")
        .select("organizer_id")
        .eq("id", str(event_id))
        .execute()
    )
    if not event_result.data:
        raise HTTPException(status_code=404, detail="Event not found")
    if event_result.data[0]["organizer_id"] != user["id"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You can only view attendees for events you own.",
        )

    attendees_result = (
        get_admin_client()
        .table("registrations")
        .select("id, created_at, users(id, email, role)")
        .eq("event_id", str(event_id))
        .execute()
    )
    return attendees_result.data
