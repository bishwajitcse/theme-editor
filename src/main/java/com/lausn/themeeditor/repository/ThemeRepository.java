package com.lausn.themeeditor.repository;

import com.lausn.themeeditor.model.Theme;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ThemeRepository extends JpaRepository<Theme, Long> {

    Optional<Theme> findByActiveTrue();

    boolean existsByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCaseAndIdNot(String name, Long id);

    List<Theme> findAllByOrderByCreatedAtAsc();

    /** Clears the active flag on every row in one shot. */
    @Modifying
    @Query("UPDATE Theme t SET t.active = false")
    void deactivateAll();
}
