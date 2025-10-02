FROM public.ecr.aws/docker/library/python:3.9

WORKDIR /app

# Update package list and install system dependencies including NFS utils
RUN apt-get update && apt-get install -y \
    gcc \
    curl \
    nfs-common \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements and install Python dependencies
COPY requirements.txt .
RUN python -m pip install --no-cache-dir --upgrade pip
RUN python -m pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Create directories for storage
RUN mkdir -p /app/local_sessions /app/shared_storage

# Set permissions for mounted EFS
RUN chmod 755 /app/shared_storage

EXPOSE 5000

HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:5000/health || exit 1

CMD ["python", "app.py"]
