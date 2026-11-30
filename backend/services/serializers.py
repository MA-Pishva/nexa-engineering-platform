from rest_framework import serializers
from django.db import transaction
from .models import Service, ServiceRequest, Tag
from company.serializers import CompanySerializer
from company.models import Company


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ["id", "tag_name"]


class ServiceSerializer(serializers.ModelSerializer):
    tags = TagSerializer(many=True, read_only=True)

    class Meta:
        model = Service
        fields = ["id", "title", "description", "image_url", "tags"]


class ServiceRequestSerializer(serializers.ModelSerializer):
    company = serializers.JSONField(write_only=True)
    company_obj = CompanySerializer(source='company', read_only=True)

    class Meta:
        model = ServiceRequest
        fields = [
            "id",
            "company",        
            "company_obj",    
            "service",
            "contact_full_name",
            "contact_job_title",
            "details",
        ]

    @staticmethod
    def _normalize_city_id(city_value):
        if isinstance(city_value, dict):
            return city_value.get("id") or city_value.get("pk")
        return city_value

    @staticmethod
    def _is_pk(val):
        if isinstance(val, int):
            return True
        if isinstance(val, str) and val.isdigit():
            return True
        return False

    @transaction.atomic
    def create(self, validated_data):
        raw_company = validated_data.pop("company")

        if self._is_pk(raw_company):
            company = Company.objects.get(pk=int(raw_company))
            return ServiceRequest.objects.create(company=company, **validated_data)

        if not isinstance(raw_company, dict):
            raise serializers.ValidationError({"company": "Invalid format. Provide a company id or object."})

        if "city" in raw_company and "city_id" not in raw_company:
            raw_company["city_id"] = self._normalize_city_id(raw_company.pop("city"))

        email = raw_company.get("email")
        existing = Company.objects.filter(email=email).first() if email else None

        if existing:
            ser = CompanySerializer(existing, data=raw_company, partial=True, context=self.context)
            ser.is_valid(raise_exception=True)
            company = ser.save()
        else:
            ser = CompanySerializer(data=raw_company, context=self.context)
            ser.is_valid(raise_exception=True)
            company = ser.save()

        return ServiceRequest.objects.create(company=company, **validated_data)
