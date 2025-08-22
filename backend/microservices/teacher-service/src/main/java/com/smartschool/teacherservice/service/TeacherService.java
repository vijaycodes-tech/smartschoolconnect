package com.smartschool.teacherservice.service;

import com.smartschool.teacherservice.entity.Teacher;
import com.smartschool.teacherservice.dto.TeacherDto;
import com.smartschool.teacherservice.repository.TeacherRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class TeacherService {

    private final TeacherRepository teacherRepository;

    @Transactional(readOnly = true)
    public List<TeacherDto> getAllActiveTeachers() {
        return teacherRepository.findActiveTeachers()
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public TeacherDto getTeacherById(Long id) {
        Teacher teacher = teacherRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Teacher not found with id: " + id));
        return convertToDto(teacher);
    }

    @Transactional(readOnly = true)
    public TeacherDto getTeacherByUserId(Long userId) {
        Teacher teacher = teacherRepository.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Teacher not found with user id: " + userId));
        return convertToDto(teacher);
    }

    @Transactional(readOnly = true)
    public TeacherDto getTeacherByEmployeeId(String employeeId) {
        Teacher teacher = teacherRepository.findByEmployeeId(employeeId)
                .orElseThrow(() -> new RuntimeException("Teacher not found with employee id: " + employeeId));
        return convertToDto(teacher);
    }

    @Transactional(readOnly = true)
    public List<TeacherDto> getTeachersBySubject(String subject) {
        return teacherRepository.findActiveTeachersBySubject(subject)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TeacherDto> getTeachersByClass(String className) {
        return teacherRepository.findActiveTeachersByClass(className)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TeacherDto> searchTeachers(String query) {
        return teacherRepository.searchActiveTeachers(query)
                .stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public TeacherDto createTeacher(TeacherDto teacherDto) {
        // Check if teacher already exists
        if (teacherRepository.existsByEmployeeId(teacherDto.getEmployeeId())) {
            throw new RuntimeException("Teacher with employee ID already exists: " + teacherDto.getEmployeeId());
        }
        if (teacherRepository.existsByUserId(teacherDto.getUserId())) {
            throw new RuntimeException("Teacher with user ID already exists: " + teacherDto.getUserId());
        }

        Teacher teacher = Teacher.builder()
                .userId(teacherDto.getUserId())
                .employeeId(teacherDto.getEmployeeId())
                .firstName(teacherDto.getFirstName())
                .lastName(teacherDto.getLastName())
                .email(teacherDto.getEmail())
                .phoneNumber(teacherDto.getPhoneNumber())
                .address(teacherDto.getAddress())
                .dateOfBirth(teacherDto.getDateOfBirth())
                .gender(teacherDto.getGender())
                .joiningDate(teacherDto.getJoiningDate())
                .salary(teacherDto.getSalary())
                .qualification(teacherDto.getQualification())
                .specialization(teacherDto.getSpecialization())
                .bio(teacherDto.getBio())
                .profileImageUrl(teacherDto.getProfileImageUrl())
                .subjects(teacherDto.getSubjects())
                .classesAssigned(teacherDto.getClassesAssigned())
                .experienceYears(teacherDto.getExperienceYears())
                .status(Teacher.Status.ACTIVE)
                .build();

        Teacher savedTeacher = teacherRepository.save(teacher);
        return convertToDto(savedTeacher);
    }

    public TeacherDto updateTeacher(Long id, TeacherDto teacherDto) {
        Teacher teacher = teacherRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Teacher not found with id: " + id));

        teacher.setFirstName(teacherDto.getFirstName());
        teacher.setLastName(teacherDto.getLastName());
        teacher.setEmail(teacherDto.getEmail());
        teacher.setPhoneNumber(teacherDto.getPhoneNumber());
        teacher.setAddress(teacherDto.getAddress());
        teacher.setDateOfBirth(teacherDto.getDateOfBirth());
        teacher.setGender(teacherDto.getGender());
        teacher.setSalary(teacherDto.getSalary());
        teacher.setQualification(teacherDto.getQualification());
        teacher.setSpecialization(teacherDto.getSpecialization());
        teacher.setBio(teacherDto.getBio());
        teacher.setProfileImageUrl(teacherDto.getProfileImageUrl());
        teacher.setSubjects(teacherDto.getSubjects());
        teacher.setClassesAssigned(teacherDto.getClassesAssigned());
        teacher.setExperienceYears(teacherDto.getExperienceYears());

        Teacher savedTeacher = teacherRepository.save(teacher);
        return convertToDto(savedTeacher);
    }

    public TeacherDto updateTeacherStatus(Long id, Teacher.Status status) {
        Teacher teacher = teacherRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Teacher not found with id: " + id));

        teacher.setStatus(status);
        Teacher savedTeacher = teacherRepository.save(teacher);
        return convertToDto(savedTeacher);
    }

    public void deleteTeacher(Long id) {
        Teacher teacher = teacherRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Teacher not found with id: " + id));
        teacher.setStatus(Teacher.Status.INACTIVE);
        teacherRepository.save(teacher);
    }

    @Transactional(readOnly = true)
    public Map<String, Object> getTeacherStats() {
        long totalTeachers = teacherRepository.count();
        long activeTeachers = teacherRepository.countActiveTeachers();
        long inactiveTeachers = teacherRepository.countByStatus(Teacher.Status.INACTIVE);
        long onLeaveTeachers = teacherRepository.countByStatus(Teacher.Status.ON_LEAVE);

        return Map.of(
            "totalTeachers", totalTeachers,
            "activeTeachers", activeTeachers,
            "inactiveTeachers", inactiveTeachers,
            "onLeaveTeachers", onLeaveTeachers
        );
    }

    private TeacherDto convertToDto(Teacher teacher) {
        return TeacherDto.builder()
                .id(teacher.getId())
                .userId(teacher.getUserId())
                .employeeId(teacher.getEmployeeId())
                .firstName(teacher.getFirstName())
                .lastName(teacher.getLastName())
                .email(teacher.getEmail())
                .phoneNumber(teacher.getPhoneNumber())
                .address(teacher.getAddress())
                .dateOfBirth(teacher.getDateOfBirth())
                .gender(teacher.getGender())
                .joiningDate(teacher.getJoiningDate())
                .salary(teacher.getSalary())
                .qualification(teacher.getQualification())
                .specialization(teacher.getSpecialization())
                .bio(teacher.getBio())
                .profileImageUrl(teacher.getProfileImageUrl())
                .subjects(teacher.getSubjects())
                .classesAssigned(teacher.getClassesAssigned())
                .experienceYears(teacher.getExperienceYears())
                .status(teacher.getStatus())
                .createdAt(teacher.getCreatedAt())
                .updatedAt(teacher.getUpdatedAt())
                .build();
    }
}