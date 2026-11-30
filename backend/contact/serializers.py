# contact/serializers.py
from rest_framework import serializers
from .models import ContactSubmission, ContactPageContent


class ContactSubmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactSubmission
        fields = ['name', 'email', 'message']


class ContactPageContentSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactPageContent
        fields = ['page_title', 'intro', 'success_message']
