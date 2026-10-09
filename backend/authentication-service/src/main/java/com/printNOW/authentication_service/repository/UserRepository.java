package com.printNOW.authentication_service.repository;

import com.printNOW.authentication_service.model.Users;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<Users,String> {
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);


    Optional<Users> findByUsername(String username);

    Optional<Users> findByEmail(String email);
}
