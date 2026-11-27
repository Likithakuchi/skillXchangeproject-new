import uuid
import random
import datetime
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .db import (
    bookings_col, skills_col, users_col,
    transactions_col, certificates_col, reviews_col
)
from .utils import (
    serialize_doc, serialize_docs, login_required,
    student_required, admin_required, get_authenticated_user
)


@api_view(['GET'])
@login_required
def list_bookings(request):
    user = request.user_obj
    role = user.get('role')

    if role == 'admin':
        # Admin can view all platform bookings
        status_filter = request.GET.get('status', '').strip()
        query = {}
        if status_filter:
            query['status'] = status_filter
        bookings = bookings_col.find(query, sort=[('created_at', -1)])
    else:
        # Student sees bookings where they are learner or tutor
        mode = request.GET.get('mode', 'all')  # 'learning', 'teaching', 'all'
        user_id = user.get('_id')
        if mode == 'learning':
            query = {'learner_id': user_id}
        elif mode == 'teaching':
            query = {'tutor_id': user_id}
        else:
            query = {'$or': [{'learner_id': user_id}, {'tutor_id': user_id}]}

        bookings = bookings_col.find(query, sort=[('created_at', -1)])

    return Response({'bookings': serialize_docs(bookings)})


@api_view(['POST'])
@student_required
def create_booking(request):
    learner = request.user_obj
    learner_id = learner.get('_id')
    data = request.data

    skill_id = data.get('skill_id')
    session_date = data.get('session_date')
    session_time = data.get('session_time')
    learner_notes = data.get('learner_notes', '').strip()

    if not skill_id or not session_date or not session_time:
        return Response({'error': 'Skill, date, and time slot are required.'}, status=status.HTTP_400_BAD_REQUEST)

    skill = skills_col.find_one({'_id': skill_id})
    if not skill:
        return Response({'error': 'Selected skill does not exist.'}, status=status.HTTP_404_NOT_FOUND)

    if skill.get('tutor_id') == learner_id:
        return Response({'error': 'You cannot book your own skill session.'}, status=status.HTTP_400_BAD_REQUEST)

    # Check Learner Credit Balance
    fresh_learner = users_col.find_one({'_id': learner_id})
    current_credits = fresh_learner.get('time_credits', 0)
    cost = skill.get('credit_cost', 1)

    if current_credits < cost:
        return Response({
            'error': f'Insufficient Time Credits! You have {current_credits} credits, but this session requires {cost} credit. Teach a skill to earn credits!'
        }, status=status.HTTP_400_BAD_REQUEST)

    now = datetime.datetime.utcnow().isoformat()
    booking_id = f"booking_{uuid.uuid4().hex[:12]}"

    # Google Meet or Zoom Meeting Platform Selection
    meeting_platform = data.get('meeting_platform', 'google_meet').lower()
    if meeting_platform not in ['google_meet', 'zoom']:
        meeting_platform = 'google_meet'

    custom_link = data.get('meeting_link', '').strip()

    if meeting_platform == 'google_meet':
        # Generate Google Meet code format: xxx-yyyy-zzz
        import string
        def rnd_letters(n):
            return ''.join(random.choices(string.ascii_lowercase, k=n))
        meet_code = f"{rnd_letters(3)}-{rnd_letters(4)}-{rnd_letters(3)}"
        meeting_link = custom_link or f"https://meet.google.com/{meet_code}"
        zoom_id = None
        zoom_passcode = None
    else:  # zoom
        zoom_raw_id = f"{random.randint(700, 999)}{random.randint(1000, 9999)}{random.randint(100, 999)}"
        zoom_id = f"{zoom_raw_id[:3]} {zoom_raw_id[3:7]} {zoom_raw_id[7:]}"
        zoom_passcode = f"SKC{random.randint(100, 999)}"
        meeting_link = custom_link or f"https://zoom.us/j/{zoom_raw_id}?pwd={zoom_passcode}"

    # Deduct 1 Credit into Escrow
    new_learner_balance = current_credits - cost
    users_col.update_one({'_id': learner_id}, {'$set': {'time_credits': new_learner_balance}})

    # Record Escrow / Spent Transaction
    tx_id = f"tx_{uuid.uuid4().hex[:12]}"
    transactions_col.insert_one({
        '_id': tx_id,
        'user_id': learner_id,
        'type': 'spent_learning',
        'amount': -cost,
        'balance_after': new_learner_balance,
        'booking_id': booking_id,
        'description': f"Spent {cost} credit to book session: {skill.get('title')}",
        'created_at': now
    })

    # Create Booking with Meeting Platform
    new_booking = {
        '_id': booking_id,
        'skill_id': skill_id,
        'skill_title': skill.get('title'),
        'tutor_id': skill.get('tutor_id'),
        'tutor_name': skill.get('tutor_name'),
        'learner_id': learner_id,
        'learner_name': learner.get('full_name'),
        'learner_avatar': learner.get('avatar'),
        'session_date': session_date,
        'session_time': session_time,
        'duration_hours': 1,
        'credit_cost': cost,
        'status': 'confirmed',
        'meeting_platform': meeting_platform,  # 'google_meet' or 'zoom'
        'meeting_link': meeting_link,
        'zoom_meeting_id': zoom_id,
        'zoom_passcode': zoom_passcode,
        'learner_notes': learner_notes,
        'created_at': now
    }

    bookings_col.insert_one(new_booking)

    return Response({
        'message': f'Session successfully booked! 1 Time Credit held in escrow until session completion.',
        'booking': serialize_doc(new_booking),
        'remaining_credits': new_learner_balance
    }, status=status.HTTP_201_CREATED)


@api_view(['POST'])
@login_required
def complete_session(request, booking_id):
    user = request.user_obj
    booking = bookings_col.find_one({'_id': booking_id})
    if not booking:
        return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

    if booking.get('status') == 'completed':
        return Response({'message': 'This session is already marked completed.', 'booking': serialize_doc(booking)})

    # Allowed by tutor, learner, or admin
    is_admin = user.get('role') == 'admin'
    is_tutor = user.get('_id') == booking.get('tutor_id')
    is_learner = user.get('_id') == booking.get('learner_id')

    if not (is_admin or is_tutor or is_learner):
        return Response({'error': 'Unauthorized to complete this session.'}, status=status.HTTP_403_FORBIDDEN)

    now = datetime.datetime.utcnow().isoformat()
    tutor_id = booking.get('tutor_id')
    learner_id = booking.get('learner_id')
    credit_amount = booking.get('credit_cost', 1)

    # 1. Release Credit Escrow to Tutor
    tutor = users_col.find_one({'_id': tutor_id})
    if tutor:
        new_tutor_credits = tutor.get('time_credits', 0) + credit_amount
        new_teaching_hours = tutor.get('teaching_hours', 0) + booking.get('duration_hours', 1)
        users_col.update_one(
            {'_id': tutor_id},
            {'$set': {
                'time_credits': new_tutor_credits,
                'teaching_hours': new_teaching_hours
            }}
        )

        # Record Tutor Transaction
        transactions_col.insert_one({
            '_id': f"tx_{uuid.uuid4().hex[:12]}",
            'user_id': tutor_id,
            'type': 'earned_teaching',
            'amount': credit_amount,
            'balance_after': new_tutor_credits,
            'booking_id': booking_id,
            'description': f"Earned {credit_amount} credit teaching {booking.get('skill_title')} to {booking.get('learner_name')}",
            'created_at': now
        })

    # 2. Update Learner Learning Hours
    learner = users_col.find_one({'_id': learner_id})
    if learner:
        new_learning_hours = learner.get('learning_hours', 0) + booking.get('duration_hours', 1)
        users_col.update_one({'_id': learner_id}, {'$set': {'learning_hours': new_learning_hours}})

    # 3. Generate Verified Completion Certificate
    cert_id = f"cert_{uuid.uuid4().hex[:12]}"
    cert_number = f"SKC-2026-{random.randint(1000, 9999)}"
    new_cert = {
        '_id': cert_id,
        'certificate_number': cert_number,
        'student_id': learner_id,
        'student_name': booking.get('learner_name'),
        'skill_id': booking.get('skill_id'),
        'skill_title': booking.get('skill_title'),
        'tutor_id': tutor_id,
        'tutor_name': booking.get('tutor_name'),
        'tutor_title': "Verified Skill Chain Mentor",
        'hours_completed': booking.get('duration_hours', 1),
        'credits_exchanged': credit_amount,
        'issue_date': now[:10],
        'verification_url': f"https://skillchain.org/verify/{cert_number}",
        'status': 'verified',
        'created_at': now
    }
    certificates_col.insert_one(new_cert)

    # 4. Increment Skill's students_taught
    skills_col.update_one({'_id': booking.get('skill_id')}, {'$inc': {'students_taught': 1}})

    # 5. Mark Booking Completed
    bookings_col.update_one(
        {'_id': booking_id},
        {'$set': {
            'status': 'completed',
            'completed_at': now,
            'certificate_id': cert_id
        }}
    )

    fresh_booking = bookings_col.find_one({'_id': booking_id})
    return Response({
        'message': f'Session successfully completed! {credit_amount} Time Credit released to tutor and Certificate of Completion issued.',
        'booking': serialize_doc(fresh_booking),
        'certificate': serialize_doc(new_cert)
    })


@api_view(['POST'])
@login_required
def cancel_booking(request, booking_id):
    user = request.user_obj
    booking = bookings_col.find_one({'_id': booking_id})
    if not booking:
        return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

    if booking.get('status') in ['completed', 'cancelled']:
        return Response({'error': f"Cannot cancel session with status '{booking.get('status')}'."}, status=status.HTTP_400_BAD_REQUEST)

    is_admin = user.get('role') == 'admin'
    is_tutor = user.get('_id') == booking.get('tutor_id')
    is_learner = user.get('_id') == booking.get('learner_id')

    if not (is_admin or is_tutor or is_learner):
        return Response({'error': 'Unauthorized to cancel this session.'}, status=status.HTTP_403_FORBIDDEN)

    now = datetime.datetime.utcnow().isoformat()
    credit_amount = booking.get('credit_cost', 1)
    learner_id = booking.get('learner_id')

    # Refund credit to learner
    learner = users_col.find_one({'_id': learner_id})
    if learner:
        new_balance = learner.get('time_credits', 0) + credit_amount
        users_col.update_one({'_id': learner_id}, {'$set': {'time_credits': new_balance}})

        transactions_col.insert_one({
            '_id': f"tx_{uuid.uuid4().hex[:12]}",
            'user_id': learner_id,
            'type': 'refund',
            'amount': credit_amount,
            'balance_after': new_balance,
            'booking_id': booking_id,
            'description': f"Refunded {credit_amount} credit due to cancelled session: {booking.get('skill_title')}",
            'created_at': now
        })

    bookings_col.update_one({'_id': booking_id}, {'$set': {'status': 'cancelled', 'cancelled_at': now}})
    fresh = bookings_col.find_one({'_id': booking_id})

    return Response({
        'message': f'Session cancelled. {credit_amount} Time Credit refunded to learner.',
        'booking': serialize_doc(fresh)
    })


@api_view(['POST'])
@student_required
def submit_review(request, booking_id):
    learner = request.user_obj
    booking = bookings_col.find_one({'_id': booking_id})
    if not booking:
        return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

    if booking.get('learner_id') != learner.get('_id'):
        return Response({'error': 'Only the learner can review this session.'}, status=status.HTTP_403_FORBIDDEN)

    if booking.get('status') != 'completed':
        return Response({'error': 'You can only review completed sessions.'}, status=status.HTTP_400_BAD_REQUEST)

    # Check if already reviewed
    existing = reviews_col.find_one({'booking_id': booking_id})
    if existing:
        return Response({'error': 'You have already reviewed this session.'}, status=status.HTTP_400_BAD_REQUEST)

    data = request.data
    rating = int(data.get('rating', 5))
    comment = data.get('comment', '').strip()

    if rating < 1 or rating > 5:
        return Response({'error': 'Rating must be between 1 and 5 stars.'}, status=status.HTTP_400_BAD_REQUEST)

    now = datetime.datetime.utcnow().isoformat()
    rev_id = f"rev_{uuid.uuid4().hex[:12]}"

    new_review = {
        '_id': rev_id,
        'booking_id': booking_id,
        'skill_id': booking.get('skill_id'),
        'tutor_id': booking.get('tutor_id'),
        'learner_id': learner.get('_id'),
        'learner_name': learner.get('full_name'),
        'rating': rating,
        'comment': comment,
        'created_at': now
    }
    reviews_col.insert_one(new_review)

    # Recalculate Tutor Average Rating
    tutor_reviews = reviews_col.find({'tutor_id': booking.get('tutor_id')})
    if tutor_reviews:
        avg_rating = round(sum(r.get('rating', 5) for r in tutor_reviews) / len(tutor_reviews), 2)
        users_col.update_one(
            {'_id': booking.get('tutor_id')},
            {'$set': {'rating': avg_rating, 'reviews_count': len(tutor_reviews)}}
        )

    # Recalculate Skill Average Rating
    skill_revs = reviews_col.find({'skill_id': booking.get('skill_id')})
    if skill_revs:
        skill_avg = round(sum(r.get('rating', 5) for r in skill_revs) / len(skill_revs), 2)
        skills_col.update_one({'_id': booking.get('skill_id')}, {'$set': {'rating': skill_avg}})

    return Response({
        'message': 'Thank you! Your review and rating have been recorded.',
        'review': serialize_doc(new_review)
    }, status=status.HTTP_201_CREATED)


@api_view(['PATCH'])
@login_required
def update_meeting(request, booking_id):
    user = request.user_obj
    booking = bookings_col.find_one({'_id': booking_id})
    if not booking:
        return Response({'error': 'Booking not found.'}, status=status.HTTP_404_NOT_FOUND)

    is_tutor = booking.get('tutor_id') == user.get('_id')
    is_learner = booking.get('learner_id') == user.get('_id')
    is_admin = user.get('role') == 'admin'

    if not (is_tutor or is_learner or is_admin):
        return Response({'error': 'Unauthorized to modify meeting link.'}, status=status.HTTP_403_FORBIDDEN)

    data = request.data
    platform = data.get('meeting_platform', booking.get('meeting_platform', 'google_meet')).lower()
    custom_link = data.get('meeting_link', '').strip()

    update_fields = {'meeting_platform': platform}

    if platform == 'google_meet':
        if custom_link:
            update_fields['meeting_link'] = custom_link
        elif not booking.get('meeting_link') or 'meet.google.com' not in booking.get('meeting_link', ''):
            import string
            code = f"{''.join(random.choices(string.ascii_lowercase, k=3))}-{''.join(random.choices(string.ascii_lowercase, k=4))}-{''.join(random.choices(string.ascii_lowercase, k=3))}"
            update_fields['meeting_link'] = f"https://meet.google.com/{code}"
    elif platform == 'zoom':
        if custom_link:
            update_fields['meeting_link'] = custom_link
        elif not booking.get('meeting_link') or 'zoom.us' not in booking.get('meeting_link', ''):
            zoom_raw_id = f"{random.randint(700, 999)}{random.randint(1000, 9999)}{random.randint(100, 999)}"
            update_fields['zoom_meeting_id'] = f"{zoom_raw_id[:3]} {zoom_raw_id[3:7]} {zoom_raw_id[7:]}"
            update_fields['zoom_passcode'] = f"SKC{random.randint(100, 999)}"
            update_fields['meeting_link'] = f"https://zoom.us/j/{zoom_raw_id}?pwd={update_fields['zoom_passcode']}"

    if data.get('zoom_meeting_id'):
        update_fields['zoom_meeting_id'] = data.get('zoom_meeting_id')
    if data.get('zoom_passcode'):
        update_fields['zoom_passcode'] = data.get('zoom_passcode')

    bookings_col.update_one({'_id': booking_id}, {'$set': update_fields})
    fresh = bookings_col.find_one({'_id': booking_id})
    return Response({'message': 'Class meeting platform updated successfully.', 'booking': serialize_doc(fresh)})

