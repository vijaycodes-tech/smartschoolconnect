package com.smartschool.adminservice.repository;

import com.smartschool.adminservice.entity.Admin;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Repository
public interface AdminRepository extends JpaRepository<Admin, Long> {
    
    Optional<Admin> findByUserId(Long userId);
    
    Optional<Admin> findByEmail(String email);
    
    Optional<Admin> findByEmployeeId(String employeeId);
    
    List<Admin> findByIsActiveTrue();
    
    List<Admin> findByAccessLevel(Admin.AccessLevel accessLevel);
    
    List<Admin> findByDepartment(String department);
    
    @Query("SELECT a FROM Admin a WHERE a.isActive = true AND a.accessLevel IN :accessLevels")
    List<Admin> findActiveAdminsByAccessLevels(@Param("accessLevels") List<Admin.AccessLevel> accessLevels);
    
    @Query("SELECT a FROM Admin a WHERE a.lastLogin BETWEEN :startDate AND :endDate")
    List<Admin> findByLastLoginBetween(@Param("startDate") LocalDateTime startDate, 
                                      @Param("endDate") LocalDateTime endDate);
    
    @Query("SELECT COUNT(a) FROM Admin a WHERE a.isActive = true")
    Long countActiveAdmins();
    
    @Query("SELECT COUNT(a) FROM Admin a WHERE a.isSuperAdmin = true")
    Long countSuperAdmins();
    
    @Query("SELECT a FROM Admin a WHERE a.firstName LIKE %:name% OR a.lastName LIKE %:name% OR a.email LIKE %:name%")
    List<Admin> searchAdminsByName(@Param("name") String name);
}