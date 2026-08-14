from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    ChildProfileViewSet, RestrictedKeywordViewSet, 
    RestrictedAppViewSet, ActivityLogViewSet, ClientSyncViewSet,
    AllowedAppViewSet, SchoolProfileViewSet, ChildReportViewSet, UserProfileViewSet,
    LearningProgressViewSet, AcademicMarkViewSet, ChatMessageViewSet, ContactViewSet
)

router = DefaultRouter()
router.register(r'children', ChildProfileViewSet, basename='child')
router.register(r'keywords', RestrictedKeywordViewSet, basename='keyword')
router.register(r'apps', RestrictedAppViewSet, basename='app')
router.register(r'logs', ActivityLogViewSet, basename='log')
router.register(r'allowed-apps', AllowedAppViewSet, basename='allowed-app')
router.register(r'schools', SchoolProfileViewSet, basename='school')
router.register(r'reports', ChildReportViewSet, basename='report')
router.register(r'profile', UserProfileViewSet, basename='profile')
router.register(r'learning-progress', LearningProgressViewSet, basename='learning-progress')
router.register(r'marks', AcademicMarkViewSet, basename='mark')
router.register(r'chat', ChatMessageViewSet, basename='chat')
router.register(r'contacts', ContactViewSet, basename='contact')

urlpatterns = [
    # Standard REST endpoints for the React Dashboard
    path('', include(router.urls)),
    
    # Custom endpoints for the Python Desktop Client
    path('client/profiles/', ClientSyncViewSet.as_view({'get': 'profiles'}), name='client-profiles'),
    path('client/sync/', ClientSyncViewSet.as_view({'get': 'fetch_rules'}), name='client-sync'),
    path('client/log/', ClientSyncViewSet.as_view({'post': 'log_violation'}), name='client-log'),
    path('client/add_keyword/', ClientSyncViewSet.as_view({'post': 'add_keyword'}), name='client-add-keyword'),
    path('client/reports/', ClientSyncViewSet.as_view({'get': 'fetch_reports'}), name='client-reports'),
    path('client/learning-progress/', ClientSyncViewSet.as_view({'post': 'save_learning_progress', 'get': 'fetch_learning_progress'}), name='client-learning-progress'),
]
