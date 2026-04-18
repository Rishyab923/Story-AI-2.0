package com.storyai.controller;

import com.storyai.model.User;
import com.storyai.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.Optional;
import java.util.Map;
import java.util.HashMap;
import com.storyai.config.JwtUtil;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/auth")
public class AuthController {

  @Autowired
  private UserRepository userRepository;

  @Autowired
  private JwtUtil jwtUtil;

  @PostMapping("/signup")
  public String signup(@RequestBody User user) {
    Optional<User> existing = userRepository.findByEmail(user.getEmail());
    if (existing.isPresent())
      return "User already exists";
    userRepository.save(user);
    return "Signup successful";
  }

  @PostMapping("/login")
  public Object login(@RequestBody User user) {
    Optional<User> dbUser = userRepository.findByEmail(user.getEmail());
    if (dbUser.isPresent() && dbUser.get().getPassword().equals(user.getPassword())) {
      String token = jwtUtil.generateToken(dbUser.get().getEmail());
      Map<String, Object> response = new HashMap<>();
      response.put("token", token);
      response.put("user", dbUser.get());
      return response;
    }
    return "Invalid credentials";
  }

  // NEW ENDPOINT
  @GetMapping("/user/{email}")
  public Object getUser(@PathVariable String email) {
    return userRepository.findByEmail(email).orElse(null);
  }
}
