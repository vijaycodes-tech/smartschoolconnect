#!/bin/bash

# SmartSchool Connect - Quick Start Spring Boot Services
echo "🚀 Starting SmartSchool Connect Spring Boot Services..."

# Check if Java is installed
if ! command -v java &> /dev/null; then
    echo "❌ Java is not installed. Please install Java 17+ first."
    exit 1
fi

# Check if Maven is installed
if ! command -v mvn &> /dev/null; then
    echo "❌ Maven is not installed. Please install Maven 3.6+ first."
    exit 1
fi

# Start infrastructure with Docker
echo "📦 Starting infrastructure services (PostgreSQL, Redis, Eureka)..."
docker-compose up -d postgres redis eureka-server

# Wait for infrastructure to be ready
echo "⏳ Waiting for infrastructure services to start..."
sleep 15

# Build all services
echo "🔨 Building all Spring Boot services..."
mvn clean package -DskipTests

# Start API Gateway
echo "🌐 Starting API Gateway on port 8080..."
java -jar api-gateway/target/api-gateway-1.0.0.jar &
API_GATEWAY_PID=$!

# Wait for API Gateway
sleep 10

# Start User Service
echo "👥 Starting User Service on port 8081..."
java -jar microservices/user-service/target/user-service-1.0.0.jar &
USER_SERVICE_PID=$!

# Start Teacher Service
echo "👨‍🏫 Starting Teacher Service on port 8082..."
java -jar microservices/teacher-service/target/teacher-service-1.0.0.jar &
TEACHER_SERVICE_PID=$!

# Start Student Service
echo "👨‍🎓 Starting Student Service on port 8083..."
java -jar microservices/student-service/target/student-service-1.0.0.jar &
STUDENT_SERVICE_PID=$!

# Start Assignment Service
echo "📝 Starting Assignment Service on port 8084..."
java -jar microservices/assignment-service/target/assignment-service-1.0.0.jar &
ASSIGNMENT_SERVICE_PID=$!

# Wait for all services to start
echo "⏳ Waiting for all services to initialize..."
sleep 30

# Verify services are running
echo "🔍 Verifying services..."
curl -f http://localhost:8080/actuator/health > /dev/null 2>&1 && echo "✅ API Gateway is running" || echo "❌ API Gateway failed to start"
curl -f http://localhost:8081/actuator/health > /dev/null 2>&1 && echo "✅ User Service is running" || echo "❌ User Service failed to start"
curl -f http://localhost:8082/actuator/health > /dev/null 2>&1 && echo "✅ Teacher Service is running" || echo "❌ Teacher Service failed to start"
curl -f http://localhost:8083/actuator/health > /dev/null 2>&1 && echo "✅ Student Service is running" || echo "❌ Student Service failed to start"
curl -f http://localhost:8084/actuator/health > /dev/null 2>&1 && echo "✅ Assignment Service is running" || echo "❌ Assignment Service failed to start"

echo ""
echo "🎉 SmartSchool Connect Services Status:"
echo "📊 Eureka Dashboard: http://localhost:8761"
echo "🌐 API Gateway: http://localhost:8080"
echo "👥 User Service: http://localhost:8081"
echo "👨‍🏫 Teacher Service: http://localhost:8082"
echo "👨‍🎓 Student Service: http://localhost:8083"
echo "📝 Assignment Service: http://localhost:8084"
echo ""
echo "🔄 React Frontend should now connect to Spring Boot services!"
echo ""
echo "To stop all services, run: ./stop-services.sh"

# Create stop script
cat > stop-services.sh << 'EOF'
#!/bin/bash
echo "🛑 Stopping SmartSchool Connect Services..."

# Kill Java processes
pkill -f "api-gateway"
pkill -f "user-service"
pkill -f "teacher-service"
pkill -f "student-service"
pkill -f "assignment-service"

# Stop Docker containers
docker-compose down

echo "✅ All services stopped."
EOF

chmod +x stop-services.sh

# Save PIDs for later cleanup
echo "API_GATEWAY_PID=$API_GATEWAY_PID" > .service_pids
echo "USER_SERVICE_PID=$USER_SERVICE_PID" >> .service_pids
echo "TEACHER_SERVICE_PID=$TEACHER_SERVICE_PID" >> .service_pids
echo "STUDENT_SERVICE_PID=$STUDENT_SERVICE_PID" >> .service_pids
echo "ASSIGNMENT_SERVICE_PID=$ASSIGNMENT_SERVICE_PID" >> .service_pids

echo "💾 Service PIDs saved to .service_pids"
echo "✨ Setup complete! Your Spring Boot services are now running."