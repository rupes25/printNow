package com.printNOW.authentication_service.service;

import com.printNOW.authentication_service.dto.LoginReq;
import com.printNOW.authentication_service.dto.RegisterReq;
import com.printNOW.authentication_service.dto.RegisterRes;
import com.printNOW.authentication_service.model.Users;
import com.printNOW.authentication_service.repository.UserRepository;
import com.printNOW.authentication_service.security.JwtService;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class UserService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Value("${auth.cookie.secure:false}")
    private boolean secureCookie;

    @Value("${auth.cookie.same-site:Lax}")
    private String sameSiteCookie;

    public RegisterRes register(RegisterReq req,HttpServletResponse response){
        String name = normalize(req.getName());
        String username = normalize(req.getUsername());
        String email = normalize(req.getEmail());
        String phoneNo = normalize(req.getPhoneNo());
        String password = req.getPassword();

        if(username == null || email == null ||name == null || phoneNo == null || password == null || req.getRole() == null){
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "All registration fields are required.");
        }

        if (name.length() < 3 || password.getBytes(StandardCharsets.UTF_8).length > 72) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Use a name of at least 3 characters and a password of up to 72 bytes.");
        }
        email = email.toLowerCase(Locale.ROOT);
        if(userRepository.existsByUsername(username) || userRepository.existsByEmail(email)){
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This username or email is already taken.");
        }

        Users users = new Users();
        users.setEmail(email);
        users.setUsername(username);
        users.setName(name);
        users.setPhoneNo(phoneNo);
        users.setPassword(
                passwordEncoder.encode(password)
        );
        users.setRole(req.getRole());

        Users savedUsers = userRepository.save(users);

        String token = jwtService.generateToken(savedUsers);
        setTokenCookie(response,token);

        return mapToDto(savedUsers, "User registered successfully.");
    }

    public RegisterRes login(LoginReq req, HttpServletResponse response) {

        String usernameOrEmail = normalize(
                req.getEmail() != null ? req.getEmail() : req.getUsernameOrEmail()
        );
        String password = req.getPassword();

        if (usernameOrEmail == null || password == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email and password are required.");
        }

        String login = usernameOrEmail.toLowerCase(Locale.ROOT);
        Users users = userRepository.findByUsername(usernameOrEmail)
                .or(() -> userRepository.findByEmail(login))
                .orElseThrow(() ->
                        new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid login credentials.")
                );

        if (password.getBytes(StandardCharsets.UTF_8).length > 72 || !passwordEncoder.matches(password, users.getPassword())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid login credentials.");
        }

        String token = jwtService.generateToken(users);

        setTokenCookie(response, token);

        return mapToDto(users, "Login successful.");
    }


    public void logout(HttpServletResponse response){
        response.addHeader(HttpHeaders.SET_COOKIE, buildTokenCookie("", 0).toString());
    }

    public RegisterRes getProfile(Authentication authentication) {
        Users user = userRepository.findById(authentication.getName())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "User account was not found."
                ));
        return mapToDto(user, "Profile loaded.");
    }



    private void setTokenCookie(HttpServletResponse response, String token) {
        response.addHeader(HttpHeaders.SET_COOKIE, buildTokenCookie(token, 60 * 60).toString());
    }

    private ResponseCookie buildTokenCookie(String value, long maxAgeSeconds) {
        return ResponseCookie.from("token", value)
                .httpOnly(true)
                .secure(secureCookie)
                .path("/")
                .maxAge(maxAgeSeconds)
                .sameSite(sameSiteCookie)
                .build();
    }


    private RegisterRes mapToDto(Users auth, String message){
        RegisterRes res = new RegisterRes();
        res.setMessage(message);

        RegisterRes.AuthUser user = new RegisterRes.AuthUser();
        user.setId(auth.getId());
        user.setEmail(auth.getEmail());
        user.setUsername(auth.getUsername());
        user.setName(auth.getName());
        user.setPhoneNo(auth.getPhoneNo());
        user.setRole(auth.getRole());
        res.setUser(user);
        return res;
    }

    private String normalize(String value){
        if(value == null){
            return null;
        }
        String trimmedValue = value.trim();
        if(trimmedValue.isEmpty()){
            return null;
        }
        return trimmedValue;
    }

}
