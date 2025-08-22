# Quick Start Guide: Spring Boot Services

## 🚀 Latest Update: Enhanced Services with Comprehensive Dashboards
The teacher and student services now include:
- **Comprehensive Dashboard Analytics** - Real-time performance metrics and statistics
- **Advanced Activity Tracking** - Detailed logging of user activities and behaviors  
- **Performance Analytics** - Subject-wise performance, trends, and rankings
- **Learning Pattern Analysis** - Study habits, preferences, and improvement tracking
- **Enhanced Integration Endpoints** - Complete API coverage for React frontend

## Prerequisites Check
Before starting the services, ensure you have:
- ✅ Java 17+ installed (`java -version`)
- ✅ Maven 3.6+ installed (`mvn -version`)
- ✅ Docker and Docker Compose installed (`docker --version`)

## Method 1: One-Click Quick Start (Recommended)

### 1. Navigate to Backend Directory
```bash
cd backend
```

### 2. Run Quick Start Script
```bash
# Make script executable and run
chmod +x quick-start-services.sh
./quick-start-services.sh
```

This script will:
- ✅ Start PostgreSQL, Redis, and Eureka Server with Docker
- ✅ Build all Spring Boot services with Maven
- ✅ Start API Gateway, User, Teacher, Student, and Assignment services
- ✅ Verify all services are running and healthy
- ✅ Display service URLs and status

### 3. Alternative: Docker Compose Only
```bash
# Start all services including databases
docker-compose up -d

# View logs in real-time (optional)
docker-compose logs -f
```

### 3. Verify Services Are Running
```bash
# Check service status
docker-compose ps

# Expected output should show all services as "Up"
```

### 4. Test API Gateway
```bash
# Test if API Gateway is accessible
curl http://localhost:8080/actuator/health

# Expected response: {"status":"UP"}
```

## Method 2: Manual Development Setup

### 1. Start Infrastructure First
```bash
cd backend
docker-compose up postgres redis eureka-server -d
```

### 2. Build All Services
```bash
mvn clean install
```

### 3. Start Services in Order

#### Terminal 1 - API Gateway
```bash
cd api-gateway
mvn spring-boot:run
```

#### Terminal 2 - User Service  
```bash
cd microservices/user-service
mvn spring-boot:run
```

#### Terminal 3 - Teacher Service
```bash
cd microservices/teacher-service
mvn spring-boot:run
```

#### Terminal 4 - Student Service
```bash
cd microservices/student-service
mvn spring-boot:run
```

#### Terminal 5 - Assignment Service
```bash
cd microservices/assignment-service
mvn spring-boot:run
```

## Service URLs
Once started, services will be available at:
- **Eureka Dashboard**: http://localhost:8761
- **API Gateway**: http://localhost:8080
- **User Service**: http://localhost:8081
- **Teacher Service**: http://localhost:8082
- **Student Service**: http://localhost:8083
- **Assignment Service**: http://localhost:8084

## Frontend Integration Test
```bash
# Test if frontend can connect to backend
curl http://localhost:5000/api/teachers
curl http://localhost:5000/api/students

# Should return data instead of connection errors
```

## Troubleshooting

### Port Already in Use
```bash
# Kill processes on specific ports
sudo lsof -ti:8080 | xargs kill -9
sudo lsof -ti:8081 | xargs kill -9
```

### Database Connection Issues
```bash
# Restart PostgreSQL container
docker-compose restart postgres

# Check database status
docker-compose logs postgres
```

### Service Discovery Issues
```bash
# Check Eureka Server
curl http://localhost:8761/eureka/apps

# Restart Eureka if needed
docker-compose restart eureka-server
```

## Quick Verification Commands
```bash
# Check all containers
docker-compose ps

# Check service registration with Eureka
curl http://localhost:8761/eureka/apps | grep -o '<name>[^<]*' | cut -d'>' -f2

# Test API Gateway routing
curl http://localhost:8080/api/users/stats
curl http://localhost:8080/api/teachers
curl http://localhost:8080/api/students
```

## Stop Services
```bash
# Stop all Docker services
docker-compose down

# Stop with volume cleanup
docker-compose down -v
```

---

## Need Help?
If services fail to start:
1. Check the console logs for specific error messages
2. Ensure all required ports (8080-8087, 8761, 5432, 6379) are available
3. Verify Java and Maven versions meet requirements
4. Try the Docker method if manual setup fails

The React frontend will automatically connect to the Spring Boot services once they're running on the expected ports.