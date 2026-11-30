package csit321g10.b1t1.shimmerandshield.service;

import csit321g10.b1t1.shimmerandshield.dto.LoginRequest;
import csit321g10.b1t1.shimmerandshield.dto.RegisterRequest;
import csit321g10.b1t1.shimmerandshield.dto.UserCreateRequest;
import csit321g10.b1t1.shimmerandshield.dto.UserResponse;
import csit321g10.b1t1.shimmerandshield.entity.Role;
import csit321g10.b1t1.shimmerandshield.entity.UserEntity;
import csit321g10.b1t1.shimmerandshield.exception.UnauthorizedException;
import csit321g10.b1t1.shimmerandshield.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class AuthService {

    private static final String BAD_CREDENTIALS = "Invalid email or password";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final UserService userService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, UserService userService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.userService = userService;
    }

    // REGISTER - customers only (staff accounts are created by the shop, not through public sign-up)
    public UserResponse register(RegisterRequest request) {
        return userService.create(new UserCreateRequest(
                request.fullName(), request.email(), request.password(), Role.CUSTOMER));
    }

    // LOGIN - same message for every failure so nobody can probe which emails exist
    @Transactional(readOnly = true)
    public UserResponse login(LoginRequest request) {
        UserEntity user = userRepository.findByEmail(request.email().trim().toLowerCase())
                .orElseThrow(() -> new UnauthorizedException(BAD_CREDENTIALS));
        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new UnauthorizedException(BAD_CREDENTIALS);
        }
        if (request.role() != null && request.role() != user.getRole()) {
            throw new UnauthorizedException(BAD_CREDENTIALS);
        }
        return UserResponse.from(user);
    }
}
