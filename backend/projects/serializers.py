# projects/serializers.py
from rest_framework import serializers
from .models import (
    Project, ProjectImage, ProjectChallenge,
    ProjectSolution, ProjectTechnology, ProjectResult
)


class ProjectImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectImage
        fields = ['id', 'image', 'alt_text']  


class ProjectChallengeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectChallenge
        fields = ['id', 'description'] 


class ProjectSolutionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectSolution
        fields = ['id', 'description']  


class ProjectTechnologySerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectTechnology
        fields = ['id', 'name']  


class ProjectResultSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProjectResult
        fields = ['id', 'description'] 


class ProjectSerializer(serializers.ModelSerializer):
    images = ProjectImageSerializer(many=True, read_only=True)
    challenges = ProjectChallengeSerializer(many=True, read_only=True)
    solutions = ProjectSolutionSerializer(many=True, read_only=True)
    technologies = ProjectTechnologySerializer(many=True, read_only=True)
    results = ProjectResultSerializer(many=True, read_only=True)
    service = serializers.StringRelatedField()

    class Meta:
        model = Project
        fields = [
            'id', 'title', 'category', 'client', 'project_value',
            'duration', 'location', 'description', 'start_date',
            'completion_date', 'service', 'images', 'challenges',
            'solutions', 'technologies', 'results'
        ]
