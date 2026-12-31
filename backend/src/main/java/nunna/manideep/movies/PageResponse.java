package nunna.manideep.movies;

public record PageResponse<T>(java.util.List<T> content, int page, int size, long totalElements, int totalPages) {
    static <T> PageResponse<T> from(org.springframework.data.domain.Page<T> result) {
        return new PageResponse<>(result.getContent(), result.getNumber(), result.getSize(), result.getTotalElements(), result.getTotalPages());
    }
}
