#!/bin/bash

echo "🚀 SmartSchool Connect - Complete Setup Script"
echo "============================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker is not installed. Please install Docker first.${NC}"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo -e "${RED}❌ Docker Compose is not installed. Please install Docker Compose first.${NC}"
    exit 1
fi

# Check if Maven is installed
if ! command -v mvn &> /dev/null; then
    echo -e "${RED}❌ Maven is not installed. Please install Maven first.${NC}"
    exit 1
fi

echo -e "${BLUE}🔧 Building all microservices...${NC}"

# Build each microservice
services=("eureka-server" "api-gateway" "user-service" "teacher-service" "student-service" "attendance-service" "assignment-service" "notification-service" "admin-service")

for service in "${services[@]}"; do
    if [ "$service" = "eureka-server" ] || [ "$service" = "api-gateway" ]; then
        service_path="./$service"
    else
        service_path="./microservices/$service"
    fi
    
    echo -e "${YELLOW}📦 Building $service...${NC}"
    cd "$service_path"
    
    if mvn clean package -DskipTests; then
        echo -e "${GREEN}✅ $service built successfully${NC}"
    else
        echo -e "${RED}❌ Failed to build $service${NC}"
        exit 1
    fi
    
    cd - > /dev/null
done

echo -e "${BLUE}🐳 Starting Docker containers...${NC}"

# Stop any existing containers
docker-compose down

# Build and start all services
if docker-compose up --build -d; then
    echo -e "${GREEN}✅ All services started successfully${NC}"
else
    echo -e "${RED}❌ Failed to start services${NC}"
    exit 1
fi

echo -e "${BLUE}⏳ Waiting for services to be ready...${NC}"

# Wait for Eureka Server
echo -e "${YELLOW}🔍 Waiting for Eureka Server...${NC}"
while ! curl -f http://localhost:8761/actuator/health > /dev/null 2>&1; do
    sleep 5
    echo -e "${YELLOW}⏳ Still waiting for Eureka Server...${NC}"
done
echo -e "${GREEN}✅ Eureka Server is ready${NC}"

# Wait for API Gateway
echo -e "${YELLOW}🔍 Waiting for API Gateway...${NC}"
while ! curl -f http://localhost:8080/actuator/health > /dev/null 2>&1; do
    sleep 5
    echo -e "${YELLOW}⏳ Still waiting for API Gateway...${NC}"
done
echo -e "${GREEN}✅ API Gateway is ready${NC}"

echo -e "${GREEN}🎉 SmartSchool Connect is ready!${NC}"
echo -e "${BLUE}📊 Service URLs:${NC}"
echo -e "🌐 Eureka Dashboard: ${YELLOW}http://localhost:8761${NC}"
echo -e "🚪 API Gateway: ${YELLOW}http://localhost:8080${NC}"
echo -e "👤 User Service: ${YELLOW}http://localhost:8081${NC}"
echo -e "👨‍🏫 Teacher Service: ${YELLOW}http://localhost:8082${NC}"
echo -e "👨‍🎓 Student Service: ${YELLOW}http://localhost:8086${NC}"
echo -e "📊 Attendance Service: ${YELLOW}http://localhost:8083${NC}"
echo -e "📝 Assignment Service: ${YELLOW}http://localhost:8084${NC}"
echo -e "📢 Notification Service: ${YELLOW}http://localhost:8085${NC}"
echo -e "⚙️ Admin Service: ${YELLOW}http://localhost:8087${NC}"

echo -e "${BLUE}📋 Useful Commands:${NC}"
echo -e "• View logs: ${YELLOW}docker-compose logs -f [service-name]${NC}"
echo -e "• Stop services: ${YELLOW}docker-compose down${NC}"
echo -e "• Restart service: ${YELLOW}docker-compose restart [service-name]${NC}"
echo -e "• View service status: ${YELLOW}docker-compose ps${NC}"

echo -e "${GREEN}🚀 Setup completed successfully!${NC}"