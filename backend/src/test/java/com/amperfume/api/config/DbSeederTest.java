package com.amperfume.api.config;

import com.amperfume.api.entity.User;
import com.amperfume.api.enums.Role;
import com.amperfume.api.repository.CategoryRepository;
import com.amperfume.api.repository.ProductRepository;
import com.amperfume.api.repository.SiteSettingsRepository;
import com.amperfume.api.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class DbSeederTest {

    private static final String PASSWORD = "seven Blue kettles 42";

    private final UserRepository users = mock(UserRepository.class);
    private final CategoryRepository categories = mock(CategoryRepository.class);
    private final ProductRepository products = mock(ProductRepository.class);
    private final SiteSettingsRepository settings = mock(SiteSettingsRepository.class);
    private final PasswordEncoder encoder = new BCryptPasswordEncoder(4);
    private final AppProperties props = new AppProperties();

    private void run() {
        new DataSeeder(users, categories, products, settings, encoder, props).run();
    }

    private void configureAdmin() {
        props.getAdmin().setEmail(" Owner@Shop.test ");
        props.getAdmin().setPassword(PASSWORD);
    }

    @Test
    void createsNoAdministratorAndNoSampleDataByDefault() {
        run();
        verify(users, never()).save(any());
        verifyNoInteractions(categories, products, settings);
    }

    @Test
    void createsTheFirstAdministratorFromTheEnvironment() {
        configureAdmin();
        run();
        ArgumentCaptor<User> saved = ArgumentCaptor.forClass(User.class);
        verify(users).save(saved.capture());
        assertThat(saved.getValue().getRole()).isEqualTo(Role.ADMIN);
        assertThat(saved.getValue().getEmail()).isEqualTo("owner@shop.test");
        assertThat(encoder.matches(PASSWORD, saved.getValue().getPasswordHash())).isTrue();
    }

    @Test
    void leavesAnExistingAdministratorAlone() {
        configureAdmin();
        when(users.countByRole(Role.ADMIN)).thenReturn(1L);
        run();
        verify(users, never()).save(any());
    }

    @Test
    void neverPromotesACustomerAccount() {
        configureAdmin();
        when(users.existsByEmailIgnoreCase("owner@shop.test")).thenReturn(true);
        run();
        verify(users, never()).save(any());
    }
}
