package nunna.manideep.movies;

public record UserResponse(String email, String displayName, String role) {
    static UserResponse from(UserAccount user) {
        return new UserResponse(user.getEmail(), user.getDisplayName(), user.getRole());
    }
}
