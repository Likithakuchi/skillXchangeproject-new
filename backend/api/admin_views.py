import datetime
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .db import (
    users_col, skills_col, bookings_col,
    transactions_col, certificates_col, reviews_col, settings_col
)
from .utils import (
    serialize_doc, serialize_docs, admin_required
)


@api_view(['GET'])
@admin_required
def get_admin_dashboard_stats(request):
    total_students = users_col.count_documents({'role': 'student'})
    active_students = users_col.count_documents({'role': 'student', 'status': 'active'})
    total_skills = skills_col.count_documents({})
    approved_skills = skills_col.count_documents({'status': 'approved'})
    pending_skills = skills_col.count_documents({'status': 'pending'})
    rejected_skills = skills_col.count_documents({'status': 'rejected'})

    total_bookings = bookings_col.count_documents({})
    completed_sessions = bookings_col.count_documents({'status': 'completed'})
    confirmed_sessions = bookings_col.count_documents({'status': 'confirmed'})
    cancelled_sessions = bookings_col.count_documents({'status': 'cancelled'})

    # Credits in circulation
    all_students = users_col.find({'role': 'student'})
    total_credits = sum(s.get('time_credits', 0) for s in all_students)
    total_teaching_hours = sum(s.get('teaching_hours', 0) for s in all_students)
    total_learning_hours = sum(s.get('learning_hours', 0) for s in all_students)

    # Category breakdown
    approved_skills_list = skills_col.find({'status': 'approved'})
    categories_count = {}
    for sk in approved_skills_list:
        cat = sk.get('category', 'General')
        categories_count[cat] = categories_count.get(cat, 0) + 1

    category_stats = [{'category': k, 'count': v} for k, v in sorted(categories_count.items(), key=lambda x: x[1], reverse=True)]

    # Monthly Trends Data for Analytics Chart
    monthly_trends = [
        {'month': 'Jun', 'sessions': 12, 'credits_traded': 12, 'new_students': 6},
        {'month': 'Jul', 'sessions': 24, 'credits_traded': 24, 'new_students': 14},
        {'month': 'Aug', 'sessions': 38, 'credits_traded': 38, 'new_students': 22},
        {'month': 'Sep', 'sessions': 52, 'credits_traded': 52, 'new_students': 31},
        {'month': 'Oct', 'sessions': 78, 'credits_traded': 78, 'new_students': 45},
        {'month': 'Nov', 'sessions': 94, 'credits_traded': 94, 'new_students': 58},
    ]

    # Recent Transactions / Platform Activity
    recent_txs = transactions_col.find({}, sort=[('created_at', -1)], limit=8)
    recent_bookings = bookings_col.find({}, sort=[('created_at', -1)], limit=6)

    return Response({
        'overview': {
            'total_students': total_students,
            'active_students': active_students,
            'total_skills': total_skills,
            'approved_skills': approved_skills,
            'pending_skills': pending_skills,
            'rejected_skills': rejected_skills,
            'total_bookings': total_bookings,
            'completed_sessions': completed_sessions,
            'confirmed_sessions': confirmed_sessions,
            'cancelled_sessions': cancelled_sessions,
            'total_credits_in_circulation': total_credits,
            'total_teaching_hours': total_teaching_hours,
            'total_learning_hours': total_learning_hours,
            'certificates_issued': certificates_col.count_documents({}),
        },
        'category_stats': category_stats,
        'monthly_trends': monthly_trends,
        'recent_transactions': serialize_docs(recent_txs),
        'recent_bookings': serialize_docs(recent_bookings)
    })


@api_view(['GET'])
@admin_required
def list_students_admin(request):
    search = request.GET.get('search', '').strip()
    status_filter = request.GET.get('status', '').strip()

    query = {'role': 'student'}
    if status_filter and status_filter != 'all':
        query['status'] = status_filter

    if search:
        query['$or'] = [
            {'full_name': {'$regex': search}},
            {'email': {'$regex': search}},
            {'university': {'$regex': search}},
            {'department': {'$regex': search}}
        ]

    students = users_col.find(query, sort=[('created_at', -1)])
    return Response({'students': serialize_docs(students)})


@api_view(['PATCH'])
@admin_required
def toggle_student_status(request, student_id):
    student = users_col.find_one({'_id': student_id, 'role': 'student'})
    if not student:
        return Response({'error': 'Student not found.'}, status=status.HTTP_404_NOT_FOUND)

    new_status = 'suspended' if student.get('status') == 'active' else 'active'
    users_col.update_one({'_id': student_id}, {'$set': {'status': new_status}})

    return Response({
        'message': f"Student account has been marked as {new_status}.",
        'student_id': student_id,
        'status': new_status
    })


@api_view(['GET'])
@admin_required
def list_feedback_admin(request):
    all_reviews = reviews_col.find({}, sort=[('created_at', -1)])
    enriched = []
    for r in all_reviews:
        item = serialize_doc(r)
        skill = skills_col.find_one({'_id': r.get('skill_id')})
        tutor = users_col.find_one({'_id': r.get('tutor_id')})
        item['skill_title'] = skill.get('title') if skill else 'Unknown Skill'
        item['tutor_name'] = tutor.get('full_name') if tutor else 'Unknown Tutor'
        enriched.append(item)

    return Response({'feedback': enriched})


@api_view(['DELETE'])
@admin_required
def delete_feedback_admin(request, feedback_id):
    res = reviews_col.delete_one({'_id': feedback_id})
    if res.deleted_count == 0:
        return Response({'error': 'Feedback not found.'}, status=status.HTTP_404_NOT_FOUND)
    return Response({'message': 'Feedback successfully moderated/removed.'})


@api_view(['GET', 'PUT'])
@admin_required
def platform_settings_view(request):
    current = settings_col.find_one({'_id': 'default_settings'})
    if not current:
        current = {
            '_id': 'default_settings',
            'platform_name': 'Skill Chain',
            'starter_credits': 2,
            'auto_approve_skills': False,
            'credit_per_hour': 1,
            'support_email': 'support@skillchain.org'
        }
        settings_col.insert_one(current)

    if request.method == 'PUT':
        data = request.data
        update_fields = {}
        for k in ['platform_name', 'tagline', 'starter_credits', 'auto_approve_skills', 'credit_per_hour', 'support_email']:
            if k in data:
                update_fields[k] = data[k]
        update_fields['updated_at'] = datetime.datetime.utcnow().isoformat()
        settings_col.update_one({'_id': 'default_settings'}, {'$set': update_fields})
        current = settings_col.find_one({'_id': 'default_settings'})
        return Response({'message': 'Platform settings saved successfully.', 'settings': serialize_doc(current)})

    return Response({'settings': serialize_doc(current)})
