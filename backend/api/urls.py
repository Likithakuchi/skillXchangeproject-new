from django.urls import path
from . import auth_views
from . import skill_views
from . import booking_views
from . import wallet_views
from . import message_views
from . import certificate_views
from . import admin_views
from .seed_data import seed_database_if_empty
from rest_framework.decorators import api_view
from rest_framework.response import Response

@api_view(['POST'])
def trigger_seed(request):
    force = request.data.get('force', False)
    result = seed_database_if_empty(force=force)
    return Response(result)

urlpatterns = [
    # Initial / Demo Seed
    path('seed', trigger_seed, name='seed_database'),

    # Authentication & User Profile
    path('auth/student-register', auth_views.student_register, name='student_register'),
    path('auth/student-login', auth_views.student_login, name='student_login'),
    path('auth/admin-login', auth_views.admin_login, name='admin_login'),
    path('auth/me', auth_views.get_current_user, name='current_user'),
    path('auth/profile', auth_views.update_profile, name='update_profile'),
    path('auth/change-password', auth_views.change_password, name='change_password'),

    # Skills
    path('skills', skill_views.list_skills, name='list_skills'),
    path('skills/categories', skill_views.get_categories, name='get_categories'),
    path('skills/create', skill_views.create_skill, name='create_skill'),
    path('skills/<str:skill_id>', skill_views.get_skill_details, name='get_skill_details'),
    path('skills/<str:skill_id>/update', skill_views.update_skill, name='update_skill'),
    path('skills/<str:skill_id>/delete', skill_views.delete_skill, name='delete_skill'),
    path('skills/<str:skill_id>/status', skill_views.admin_set_skill_status, name='admin_set_skill_status'),

    # Bookings & Sessions
    path('bookings', booking_views.list_bookings, name='list_bookings'),
    path('bookings/create', booking_views.create_booking, name='create_booking'),
    path('bookings/<str:booking_id>/meeting', booking_views.update_meeting, name='update_meeting'),
    path('bookings/<str:booking_id>/complete', booking_views.complete_session, name='complete_session'),
    path('bookings/<str:booking_id>/cancel', booking_views.cancel_booking, name='cancel_booking'),
    path('bookings/<str:booking_id>/review', booking_views.submit_review, name='submit_review'),

    # Time Credit Wallet
    path('wallet', wallet_views.get_wallet, name='get_wallet'),
    path('wallet/adjust', wallet_views.admin_adjust_credits, name='admin_adjust_credits'),

    # Messages
    path('messages/conversations', message_views.get_conversations, name='get_conversations'),
    path('messages/<str:contact_id>', message_views.get_messages, name='get_messages'),
    path('messages/send', message_views.send_message, name='send_message'),

    # Certificates
    path('certificates', certificate_views.get_my_certificates, name='get_my_certificates'),
    path('certificates/<str:cert_id>', certificate_views.get_certificate_details, name='get_certificate_details'),

    # Admin Portal APIs
    path('admin/stats', admin_views.get_admin_dashboard_stats, name='admin_stats'),
    path('admin/students', admin_views.list_students_admin, name='admin_list_students'),
    path('admin/students/<str:student_id>/toggle-status', admin_views.toggle_student_status, name='toggle_student_status'),
    path('admin/feedback', admin_views.list_feedback_admin, name='admin_list_feedback'),
    path('admin/feedback/<str:feedback_id>', admin_views.delete_feedback_admin, name='delete_feedback_admin'),
    path('admin/settings', admin_views.platform_settings_view, name='platform_settings_view'),
]
