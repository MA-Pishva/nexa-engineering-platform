# Use the Python 3.13 slim image
FROM python:3.13-slim

# Set environment variables for Python
ENV PYTHONDONTWRITEBYTECODE 1
ENV PYTHONUNBUFFERED 1

# Set the working directory
WORKDIR /app

# ADD THIS LINE: Install system dependencies needed to build mysqlclient
RUN apt-get update && apt-get install -y build-essential default-libmysqlclient-dev pkg-config

# Install pipenv
RUN pip install pipenv

# Copy dependency files and install ALL dependencies (including dev)
COPY Pipfile Pipfile.lock* ./
RUN pipenv install --system --dev

# The 'command' in docker-compose.yml will run the app
# The 'volumes' in docker-compose.yml will provide the code