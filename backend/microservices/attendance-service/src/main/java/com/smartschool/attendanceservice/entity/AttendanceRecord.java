package com.smartschool.attendanceservice.entity;

import lombok.Data;
import lombok.Builder;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import jakarta.persistence.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "attendance_records")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@EntityListeners(AuditingEntityListener.class)
public class AttendanceRecord {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "student_id", nullable = false)
    private Long studentId;
    
    @Column(name = "class_id", nullable = false)
    private Long classId;
    
    @Column(name = "subject_id")
    private Long subjectId;
    
    @Column(name = "teacher_id", nullable = false)
    private Long teacherId;
    
    @Column(name = "attendance_date", nullable = false)
    private LocalDate attendanceDate;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Status status = Status.PRESENT;
    
    @Column(name = "check_in_time")
    private LocalDateTime checkInTime;
    
    @Column(name = "check_out_time")
    private LocalDateTime checkOutTime;
    
    @Column(name = "marked_by", nullable = false)
    private Long markedBy; // Teacher or Admin who marked attendance
    
    @Column(name = "remarks", length = 500)
    private String remarks;
    
    @Column(name = "late_arrival")
    private Boolean lateArrival = false;
    
    @Column(name = "early_departure")
    private Boolean earlyDeparture = false;
    
    @Column(name = "session_type")
    @Enumerated(EnumType.STRING)
    private SessionType sessionType = SessionType.FULL_DAY;
    
    @CreatedDate
    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;
    
    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    public enum Status {
        PRESENT, ABSENT, LATE, EXCUSED, MEDICAL_LEAVE, HOLIDAY
    }
    
    public enum SessionType {
        FULL_DAY, MORNING, AFTERNOON, PERIOD_WISE
    }
}