from rest_framework import serializers

from .models import (
    Country, State, City, Company,
    Office, OfficePhone, OfficeEmail, BusinessHour
)


class CountrySerializer(serializers.ModelSerializer):
    class Meta:
        model = Country
        fields = ['id', 'name', 'phone_code']


class StateSerializer(serializers.ModelSerializer):
    class Meta:
        model = State
        fields = ['id', 'name']


class CitySerializer(serializers.ModelSerializer):
    class Meta:
        model = City
        fields = ['id', 'name']


class CompanySerializer(serializers.ModelSerializer):
    city = CitySerializer(read_only=True)
    city_id = serializers.PrimaryKeyRelatedField(source='city', queryset=City.objects.all(), write_only=True)

    class Meta:
        model = Company
        fields = ['id', 'name', 'address', 'phone_number', 'email', 'website', 'city', 'city_id']


class BusinessHourSerializer(serializers.ModelSerializer):
    day = serializers.CharField(source='get_day_display', read_only=True)
    label = serializers.SerializerMethodField()

    class Meta:
        model = BusinessHour
        fields = ['day', 'is_closed', 'start_time', 'end_time', 'label']

    def get_label(self, obj: BusinessHour):
        return obj.pretty()


class OfficePhoneSerializer(serializers.ModelSerializer):
    class Meta:
        model = OfficePhone
        fields = ['label', 'number', 'order', 'is_primary']


class OfficeEmailSerializer(serializers.ModelSerializer):
    class Meta:
        model = OfficeEmail
        fields = ['label', 'email', 'order', 'is_primary']


class OfficeSerializer(serializers.ModelSerializer):
    city = CitySerializer(read_only=True)
    business_hours = BusinessHourSerializer(many=True, read_only=True)
    phones = OfficePhoneSerializer(many=True, read_only=True)
    emails = OfficeEmailSerializer(many=True, read_only=True)
    grouped_hours = serializers.SerializerMethodField()

    class Meta:
        model = Office
        fields = [
            'id', 'name', 'address', 'city',
            'projects_completed', 'client_satisfaction', 'total_investment',
            'countries', 'team_members', 'years_experience',
            'phones', 'emails', 'business_hours', 'grouped_hours',
        ]

    def get_grouped_hours(self, obj: Office):
        return obj.grouped_business_hours()


class CompanyProfileSerializer(serializers.ModelSerializer):
    from .serializers import OfficeSerializer as _OfficeSerializer  
    offices = _OfficeSerializer(many=True, read_only=True)
    city = CitySerializer(read_only=True)

    class Meta:
        model = Company
        fields = ['id', 'name', 'website', 'address', 'phone_number', 'email', 'city', 'offices']
