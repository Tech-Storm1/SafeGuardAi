from django.contrib import admin
from .models import ChildProfile, RestrictedKeyword, RestrictedApp, ActivityLog, AllowedApp

@admin.register(ChildProfile)
class ChildProfileAdmin(admin.ModelAdmin):
    list_display = ('name', 'parent', 'device_id', 'is_monitoring_active')
    search_fields = ('name', 'device_id')
    list_filter = ('is_monitoring_active',)

@admin.register(RestrictedKeyword)
class RestrictedKeywordAdmin(admin.ModelAdmin):
    list_display = ('keyword', 'child', 'severity_level', 'created_at')
    search_fields = ('keyword',)
    list_filter = ('severity_level',)

@admin.register(RestrictedApp)
class RestrictedAppAdmin(admin.ModelAdmin):
    list_display = ('app_name', 'child', 'is_blocked', 'created_at')
    search_fields = ('app_name',)
    list_filter = ('is_blocked',)

@admin.register(ActivityLog)
class ActivityLogAdmin(admin.ModelAdmin):
    list_display = ('child', 'action_taken', 'timestamp', 'matched_keyword', 'matched_app')
    list_filter = ('action_taken', 'timestamp')
    search_fields = ('details',)
@admin.register(AllowedApp)
class AllowedAppAdmin(admin.ModelAdmin):
    list_display = ('name', 'child', 'exe_path', 'created_at')
    search_fields = ('name', 'exe_path')
