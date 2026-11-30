from rest_framework import serializers
from .models import TeamProfile


class TeamProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeamProfile
        fields = [
            'user',
            'full_name',
            'job_title',
            'specialty',
            'bio',
            'experience',
            'profile_picture',
        ]
