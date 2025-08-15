package com.smartschool.assignmentservice.service;

import com.smartschool.assignmentservice.dto.AssignmentDto;
import com.smartschool.assignmentservice.entity.Assignment;
import com.smartschool.assignmentservice.repository.AssignmentRepository;
import com.smartschool.assignmentservice.repository.AssignmentSubmissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class AssignmentService {
    
    private final AssignmentRepository assignmentRepository;
    private final AssignmentSubmissionRepository submissionRepository;
    
    public List<AssignmentDto> getAllAssignments() {
        return assignmentRepository.findAll()
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public AssignmentDto getAssignmentById(Long id) {
        Assignment assignment = assignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Assignment not found with id: " + id));
        return convertToDto(assignment);
    }
    
    public List<AssignmentDto> getAssignmentsByTeacher(Long teacherId) {
        return assignmentRepository.findByTeacherId(teacherId)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public List<AssignmentDto> getAssignmentsByClass(Long classId) {
        return assignmentRepository.findByClassId(classId)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    public AssignmentDto createAssignment(AssignmentDto assignmentDto) {
        Assignment assignment = Assignment.builder()
                .title(assignmentDto.getTitle())
                .description(assignmentDto.getDescription())
                .subjectId(assignmentDto.getSubjectId())
                .teacherId(assignmentDto.getTeacherId())
                .classId(assignmentDto.getClassId())
                .dueDate(assignmentDto.getDueDate())
                .totalMarks(assignmentDto.getTotalMarks())
                .priority(assignmentDto.getPriority() != null ? assignmentDto.getPriority() : Assignment.Priority.MEDIUM)
                .status(Assignment.Status.ACTIVE)
                .submissionFormat(assignmentDto.getSubmissionFormat())
                .allowLateSubmission(assignmentDto.getAllowLateSubmission())
                .instructions(assignmentDto.getInstructions())
                .build();
        
        Assignment savedAssignment = assignmentRepository.save(assignment);
        return convertToDto(savedAssignment);
    }
    
    public AssignmentDto updateAssignment(Long id, AssignmentDto assignmentDto) {
        Assignment existingAssignment = assignmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Assignment not found with id: " + id));
        
        existingAssignment.setTitle(assignmentDto.getTitle());
        existingAssignment.setDescription(assignmentDto.getDescription());
        existingAssignment.setDueDate(assignmentDto.getDueDate());
        existingAssignment.setTotalMarks(assignmentDto.getTotalMarks());
        existingAssignment.setPriority(assignmentDto.getPriority());
        existingAssignment.setSubmissionFormat(assignmentDto.getSubmissionFormat());
        existingAssignment.setAllowLateSubmission(assignmentDto.getAllowLateSubmission());
        existingAssignment.setInstructions(assignmentDto.getInstructions());
        
        Assignment updatedAssignment = assignmentRepository.save(existingAssignment);
        return convertToDto(updatedAssignment);
    }
    
    public void deleteAssignment(Long id) {
        if (!assignmentRepository.existsById(id)) {
            throw new RuntimeException("Assignment not found with id: " + id);
        }
        assignmentRepository.deleteById(id);
    }
    
    public Map<String, Object> getAssignmentStats() {
        long totalAssignments = assignmentRepository.count();
        long activeAssignments = assignmentRepository.findByStatus(Assignment.Status.ACTIVE).size();
        long completedAssignments = assignmentRepository.findByStatus(Assignment.Status.COMPLETED).size();
        
        return Map.of(
            "totalAssignments", totalAssignments,
            "activeAssignments", activeAssignments,
            "completedAssignments", completedAssignments,
            "draftAssignments", assignmentRepository.findByStatus(Assignment.Status.DRAFT).size(),
            "archivedAssignments", assignmentRepository.findByStatus(Assignment.Status.ARCHIVED).size()
        );
    }
    
    public List<AssignmentDto> getUpcomingAssignments(Long teacherId) {
        return assignmentRepository.findUpcomingAssignmentsByTeacher(teacherId, LocalDateTime.now())
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }
    
    private AssignmentDto convertToDto(Assignment assignment) {
        Long totalSubmissions = submissionRepository.countByAssignmentId(assignment.getId());
        Long gradedSubmissions = submissionRepository.countGradedByAssignmentId(assignment.getId());
        
        return AssignmentDto.builder()
                .id(assignment.getId())
                .title(assignment.getTitle())
                .description(assignment.getDescription())
                .subjectId(assignment.getSubjectId())
                .teacherId(assignment.getTeacherId())
                .classId(assignment.getClassId())
                .dueDate(assignment.getDueDate())
                .totalMarks(assignment.getTotalMarks())
                .priority(assignment.getPriority())
                .status(assignment.getStatus())
                .submissionFormat(assignment.getSubmissionFormat())
                .allowLateSubmission(assignment.getAllowLateSubmission())
                .instructions(assignment.getInstructions())
                .createdAt(assignment.getCreatedAt())
                .updatedAt(assignment.getUpdatedAt())
                .totalSubmissions(totalSubmissions)
                .gradedSubmissions(gradedSubmissions)
                .build();
    }
}