from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.contrib.auth.models import User
from django.db.models import Q
from .models import (
    ChildProfile, RestrictedKeyword, RestrictedApp, 
    ActivityLog, AllowedApp, SchoolProfile, ChildReport, LearningProgress,
    AcademicMark, ChatMessage
)
from .serializers import (
    ChildProfileSerializer, RestrictedKeywordSerializer, 
    RestrictedAppSerializer, ActivityLogSerializer, ClientSyncSerializer,
    AllowedAppSerializer, SchoolProfileSerializer, ChildReportSerializer, 
    LearningProgressSerializer, AcademicMarkSerializer, ChatMessageSerializer
)

class SchoolProfileViewSet(viewsets.ModelViewSet):
    serializer_class = SchoolProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_superuser:
            return SchoolProfile.objects.all()
        return SchoolProfile.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['POST'])
    def link_child(self, request):
        parent_username = request.data.get('parent_username')
        child_name = request.data.get('child_name')
        age = request.data.get('age', 10)
        device_id = request.data.get('device_id')

        user = request.user
        if not hasattr(user, 'school_profile'):
            return Response({"error": "Only schools can link children."}, status=status.HTTP_403_FORBIDDEN)
        
        try:
            parent_user = User.objects.get(username=parent_username)
        except User.DoesNotExist:
            return Response({"error": "Parent not found."}, status=status.HTTP_404_NOT_FOUND)
        
        child, created = ChildProfile.objects.get_or_create(
            device_id=device_id,
            defaults={'name': child_name, 'age': age, 'parent': parent_user, 'school': user.school_profile}
        )
        if not created:
            child.school = user.school_profile
            child.save()
            
        serializer = ChildProfileSerializer(child)
        return Response(serializer.data, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

    @action(detail=False, methods=['POST'])
    def change_password(self, request):
        user = request.user
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')

        if not user.check_password(old_password):
            return Response({"error": "Wrong old password."}, status=status.HTTP_400_BAD_REQUEST)
        
        user.set_password(new_password)
        user.save()
        return Response({"status": "Password changed successfully."})

class ChildReportViewSet(viewsets.ModelViewSet):
    serializer_class = ChildReportSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            return ChildReport.objects.all()
        if hasattr(user, 'school_profile'):
            return ChildReport.objects.filter(school=user.school_profile)
        return ChildReport.objects.filter(child__parent=user)

    def perform_create(self, serializer):
        from rest_framework.exceptions import ValidationError
        user = self.request.user
        if hasattr(user, 'school_profile'):
            serializer.save(school=user.school_profile)
        else:
            raise ValidationError("Only school profiles can create reports.")

class AcademicMarkViewSet(viewsets.ModelViewSet):
    serializer_class = AcademicMarkSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            return AcademicMark.objects.all()
        if hasattr(user, 'school_profile'):
            return AcademicMark.objects.filter(school=user.school_profile).order_by('-created_at')
        return AcademicMark.objects.filter(child__parent=user).order_by('-created_at')

    def perform_create(self, serializer):
        from rest_framework.exceptions import ValidationError
        user = self.request.user
        if hasattr(user, 'school_profile'):
            school = user.school_profile
            child = serializer.validated_data.get('child')
            if child.school != school:
                raise ValidationError("You can only upload marks for students linked to your school.")
            serializer.save(school=school)
        else:
            raise ValidationError("Only school profiles can upload marks.")

class LearningProgressViewSet(viewsets.ModelViewSet):
    serializer_class = LearningProgressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            return LearningProgress.objects.all()
        if hasattr(user, 'school_profile'):
            return LearningProgress.objects.filter(child__school=user.school_profile)
        return LearningProgress.objects.filter(child__parent=user)

class ChildProfileViewSet(viewsets.ModelViewSet):
    serializer_class = ChildProfileSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            return ChildProfile.objects.all()
        if hasattr(user, 'school_profile'):
            return ChildProfile.objects.filter(school=user.school_profile)
        return ChildProfile.objects.filter(parent=user)
    
    def perform_create(self, serializer):
        serializer.save(parent=self.request.user)

    @action(detail=True, methods=['POST'])
    def set_timer(self, request, pk=None):
        child = self.get_object()
        minutes = int(request.data.get('minutes', 30))
        from django.utils import timezone
        import datetime
        child.timer_end = timezone.now() + datetime.timedelta(minutes=minutes)
        child.save()
        return Response({"status": "timer_set", "timer_end": child.timer_end})

class RestrictedKeywordViewSet(viewsets.ModelViewSet):
    serializer_class = RestrictedKeywordSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            queryset = RestrictedKeyword.objects.all()
        elif hasattr(user, 'school_profile'):
            queryset = RestrictedKeyword.objects.filter(child__school=user.school_profile, category='Academic')
        else:
            queryset = RestrictedKeyword.objects.filter(child__parent=user)
            
        child_id = self.request.query_params.get('child_id', None)
        if child_id is not None:
            queryset = queryset.filter(child_id=child_id)
        return queryset

    def perform_create(self, serializer):
        user = self.request.user
        category = 'General'
        if hasattr(user, 'school_profile'):
            category = 'Academic'
        serializer.save(added_by=user, category=category)

class RestrictedAppViewSet(viewsets.ModelViewSet):
    serializer_class = RestrictedAppSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            queryset = RestrictedApp.objects.all()
        elif hasattr(user, 'school_profile'):
            queryset = RestrictedApp.objects.filter(child__school=user.school_profile, category='Academic')
        else:
            queryset = RestrictedApp.objects.filter(child__parent=user)
            
        child_id = self.request.query_params.get('child_id', None)
        if child_id is not None:
            queryset = queryset.filter(child_id=child_id)
        return queryset

    def perform_create(self, serializer):
        user = self.request.user
        category = 'General'
        if hasattr(user, 'school_profile'):
            category = 'Academic'
        serializer.save(added_by=user, category=category)

class ActivityLogViewSet(viewsets.ModelViewSet):
    serializer_class = ActivityLogSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_superuser:
            queryset = ActivityLog.objects.all()
        else:
            queryset = ActivityLog.objects.filter(child__parent=self.request.user)
            
        child_id = self.request.query_params.get('child_id', None)
        if child_id is not None:
            queryset = queryset.filter(child_id=child_id)
        return queryset

class AllowedAppViewSet(viewsets.ModelViewSet):
    serializer_class = AllowedAppSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_superuser:
            queryset = AllowedApp.objects.all()
        else:
            queryset = AllowedApp.objects.filter(child__parent=self.request.user)
            
        child_id = self.request.query_params.get('child_id', None)
        if child_id is not None:
            queryset = queryset.filter(child_id=child_id)
        return queryset

class ClientSyncViewSet(viewsets.ViewSet):
    """
    Endpoints used specifically by the Python Desktop App.
    In a real scenario, this might use device-specific tokens instead of user auth.
    For simplicity, we'll allow standard JWT auth or specific device auth here.
    """
    permission_classes = [permissions.AllowAny] # In prod, use device specific auth

    @action(detail=False, methods=['GET'])
    def profiles(self, request):
        """Fetch all child profiles so the Desktop App can let the parent click who is using it."""
        children = ChildProfile.objects.all().values('id', 'name', 'device_id', 'age')
        return Response(list(children))

    @action(detail=False, methods=['GET'])
    def fetch_rules(self, request):
        device_id = request.query_params.get('device_id')
        if not device_id:
            return Response({"error": "device_id is required"}, status=status.HTTP_400_BAD_REQUEST)
            
        child = get_object_or_404(ChildProfile, device_id=device_id)
        
        keywords = child.restricted_keywords.values('keyword', 'severity_level')
        apps = child.restricted_apps.filter(is_blocked=True).values('app_name', 'severity_level')
        allowed = child.allowed_apps.values('name', 'exe_path')
        
        data = {
            "is_monitoring_active": child.is_monitoring_active,
            "force_lock_down": child.force_lock_down,
            "keywords": [
                {"name": k['keyword'], "level": k['severity_level']} for k in keywords
            ],
            "apps": [
                {"name": a['app_name'], "level": a['severity_level']} for a in apps
            ],
            "allowed_apps": [
                {"name": al['name'], "exe_path": al['exe_path']} for al in allowed
            ]
        }
        
        serializer = ClientSyncSerializer(data)
        return Response(serializer.data)

    @action(detail=True, methods=['POST'])
    def lock(self, request, pk=None):
        child = self.get_object()
        child.force_lock_down = True
        child.save()
        return Response({"status": "lock triggered"})

    @action(detail=False, methods=['POST'])
    def add_keyword(self, request):
        device_id = request.data.get('device_id')
        keyword_text = request.data.get('keyword')
        severity = request.data.get('severity_level', 2)
        
        if not device_id or not keyword_text:
            return Response({"error": "device_id and keyword are required"}, status=status.HTTP_400_BAD_REQUEST)
            
        child = get_object_or_404(ChildProfile, device_id=device_id)
        
        # Avoid duplicates and whitespace issues
        clean_keyword = keyword_text.lower().strip()
        if not clean_keyword:
            return Response({"error": "Invalid keyword"}, status=status.HTTP_400_BAD_REQUEST)

        keyword, created = RestrictedKeyword.objects.get_or_create(
            child=child, 
            keyword=clean_keyword,
            defaults={'severity_level': severity}
        )
        
        return Response({
            "status": "added" if created else "already exists", 
            "keyword": keyword.keyword,
            "severity": keyword.severity_level
        }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

    @action(detail=False, methods=['POST'])
    def log_violation(self, request):
        device_id = request.data.get('device_id')
        if not device_id:
            return Response({"error": "device_id is required"}, status=status.HTTP_400_BAD_REQUEST)
            
        child = get_object_or_404(ChildProfile, device_id=device_id)
        
        # Reset force lock if this log confirms it
        if request.data.get('action_taken') == 'SYSTEM_LOCKED':
            child.force_lock_down = False
            child.save()

        # Create a new log entry
        log_data = request.data.copy()
        log_data['child'] = child.id
        
        serializer = ActivityLogSerializer(data=log_data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    @action(detail=False, methods=['GET'])
    def fetch_reports(self, request):
        device_id = request.query_params.get('device_id')
        if not device_id:
            return Response({"error": "device_id is required"}, status=status.HTTP_400_BAD_REQUEST)
            
        child = get_object_or_404(ChildProfile, device_id=device_id)
        reports = ChildReport.objects.filter(child=child).order_by('-created_at')
        serializer = ChildReportSerializer(reports, many=True)
        return Response(serializer.data)

    @action(detail=False, methods=['POST'])
    def save_learning_progress(self, request):
        device_id = request.data.get('device_id')
        score = request.data.get('score')
        total_questions = request.data.get('total_questions')

        if not device_id:
            return Response({"error": "Device ID is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            child = ChildProfile.objects.get(device_id=device_id)
        except ChildProfile.DoesNotExist:
            return Response({"error": "Child not found for this device ID"}, status=status.HTTP_404_NOT_FOUND)

        progress = LearningProgress.objects.create(
            child=child,
            score=score,
            total_questions=total_questions
        )
        return Response({"status": "Progress saved", "id": progress.id}, status=status.HTTP_201_CREATED)

    @action(detail=False, methods=['GET'])
    def fetch_learning_progress(self, request):
        device_id = request.query_params.get('device_id')
        if not device_id:
            return Response({"error": "Device ID is required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            child = ChildProfile.objects.get(device_id=device_id)
        except ChildProfile.DoesNotExist:
            return Response({"error": "Child not found"}, status=status.HTTP_404_NOT_FOUND)

        progress = LearningProgress.objects.filter(child=child).order_by('-completed_at')[:5] # Return last 5 for client
        serializer = LearningProgressSerializer(progress, many=True)
        return Response(serializer.data)

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView

class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        
        user = self.user
        role = 'parent'
        profile_id = user.id
        
        if hasattr(user, 'school_profile'):
            role = 'school'
            profile_id = user.school_profile.id
            
        data['role'] = role
        data['profile_id'] = profile_id
        data['user_id'] = user.id
        data['username'] = user.username
        
        return data

class CustomTokenObtainPairView(TokenObtainPairView):
    serializer_class = CustomTokenObtainPairSerializer

class ChatMessageViewSet(viewsets.ModelViewSet):
    serializer_class = ChatMessageSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        other_user = self.request.query_params.get('with', None)
        qs = ChatMessage.objects.filter(Q(sender=user) | Q(receiver=user))
        if other_user:
            qs = qs.filter(Q(sender_id=other_user) | Q(receiver_id=other_user))
        return qs.order_by('timestamp')

    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)

class ContactViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        user = request.user
        contacts = []
        if hasattr(user, 'school_profile'):
            parents = User.objects.filter(children__school=user.school_profile).distinct()
            for p in parents:
                contacts.append({'id': p.id, 'name': p.username, 'role': 'Parent'})
        else:
            schools = SchoolProfile.objects.filter(students__parent=user).distinct()
            for s in schools:
                contacts.append({'id': s.user.id, 'name': s.school_name, 'role': 'School'})
        return Response(contacts)

class UserProfileViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def list(self, request):
        user = request.user
        return Response({
            "id": user.id,
            "username": user.username,
            "first_name": user.first_name,
            "last_name": user.last_name,
            "email": user.email
        })

    @action(detail=False, methods=['PATCH'])
    def update_profile(self, request):
        user = request.user
        user.first_name = request.data.get('first_name', user.first_name)
        user.last_name = request.data.get('last_name', user.last_name)
        user.email = request.data.get('email', user.email)
        user.save()
        return Response({"status": "Profile updated"})

    @action(detail=False, methods=['POST'])
    def change_password(self, request):
        user = request.user
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')
        if not user.check_password(old_password):
            return Response({"error": "Incorrect old password"}, status=status.HTTP_400_BAD_REQUEST)
        user.set_password(new_password)
        user.save()
        return Response({"status": "Password changed"})
