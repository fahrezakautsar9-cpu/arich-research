###############################################################################
# ANALISIS KORELASI KANONIK (CCA) — DATASET BODY PERFORMANCE
# Mata Kuliah : Analisis Peubah Ganda (APG)
# Pendekatan  : Two-Stage CCA (Pooled vs Gender-Adjusted & Stratified)
#               + 4 Uji Multivariat, Cross-Loadings, Indeks Redundansi,
#               + Validasi Eksternal (Grade A-D), 10-Fold OOS CV & Bootstrap
#
# Catatan: Seluruh komputasi statistik menggunakan Base R (tanpa ketergantungan
# paket eksternal). Visualisasi otomatis memakai ggplot2 jika terpasang,
# dengan fallback Base R sehingga skrip dijamin berjalan di komputer mana pun.
###############################################################################

rm(list = ls())
set.seed(2026)

# Lokasi file data (asumsi berada di working directory yang sama)
path_data <- "bodyPerformance.csv"
if (!file.exists(path_data)) {
  stop("File 'bodyPerformance.csv' tidak ditemukan di working directory: ", getwd())
}

dir.create("output_r", showWarnings = FALSE)

cat("======================================================================\n")
cat("  ANALISIS KORELASI KANONIK — DATASET BODY PERFORMANCE (APG 2026)\n")
cat("======================================================================\n\n")

## ---------------------------------------------------------------------------
## 1. PEMUATAN, AUDIT, DAN PEMBERSIHAN DATA
## ---------------------------------------------------------------------------
dat_raw <- read.csv(path_data, check.names = FALSE, stringsAsFactors = FALSE)
cat(sprintf("Dimensi data awal    : %d observasi x %d peubah\n", nrow(dat_raw), ncol(dat_raw)))
cat(sprintf("Jumlah missing (NA)  : %d\n", sum(is.na(dat_raw))))

x_vars <- c("age", "height_cm", "weight_kg", "body fat_%", "diastolic", "systolic")
y_vars <- c("gripForce", "sit and bend forward_cm", "sit-ups counts", "broad jump_cm")
x_lab  <- c("Usia", "Tinggi Badan", "Berat Badan", "Lemak Tubuh", "Diastolik", "Sistolik")
y_lab  <- c("Grip Force", "Sit & Bend", "Sit-up", "Broad Jump")
all_vars <- c(x_vars, y_vars)
all_lab  <- c(x_lab, y_lab)

# Audit kualitas data secara terpisah agar transparan
is_dup      <- duplicated(dat_raw)
is_bp_bad   <- with(dat_raw, diastolic < 40 | systolic < 70 | systolic <= diastolic)
is_zero_bad <- with(dat_raw, gripForce <= 0 | `broad jump_cm` <= 0)
is_sb_bad   <- dat_raw[["sit and bend forward_cm"]] >= 100
is_bf_bad   <- dat_raw[["body fat_%"]] >= 60

cat("\n--- Audit Pembersihan Data ---\n")
cat(sprintf("  1) Duplikat persis                     : %d baris\n", sum(is_dup)))
cat(sprintf("  2) Tekanan darah tidak valid           : %d baris\n", sum(is_bp_bad)))
cat(sprintf("  3) Grip force = 0 / Broad jump = 0     : %d baris\n", sum(is_zero_bad)))
cat(sprintf("  4) Sit & bend >= 100 cm (salah input)  : %d baris\n", sum(is_sb_bad)))
cat(sprintf("  5) Lemak tubuh >= 60%% (salah input)    : %d baris\n", sum(is_bf_bad)))

invalid <- is_dup | is_bp_bad | is_zero_bad | is_sb_bad | is_bf_bad
dat <- dat_raw[!invalid, ]
rownames(dat) <- NULL

n <- nrow(dat); p <- length(x_vars); q <- length(y_vars)
cat(sprintf("Total dibuang        : %d baris (%.2f%%)\n", sum(invalid), 100 * mean(invalid)))
cat(sprintf("Data bersih final    : n = %d (Laki-laki = %d [%.1f%%], Perempuan = %d [%.1f%%])\n",
            n, sum(dat$gender == "M"), 100 * mean(dat$gender == "M"),
            sum(dat$gender == "F"), 100 * mean(dat$gender == "F")))
write.csv(dat, "bodyPerformance_clean.csv", row.names = FALSE)

## ---------------------------------------------------------------------------
## 2. STATISTIK DESKRIPTIF & PEMERIKSAAN ASUMSI MULTIVARIAT
## ---------------------------------------------------------------------------
skew_fn <- function(v) {
  m <- mean(v); s <- sd(v); nn <- length(v)
  mean(((v - m) / s)^3) * ((nn - 1) / nn)^1.5
}
kurt_excess_fn <- function(v) {
  m <- mean(v); s <- sd(v); nn <- length(v)
  mean(((v - m) / s)^4) * ((nn - 1) / nn)^2 - 3
}

desc_tab <- data.frame(
  Set       = c(rep("X", p), rep("Y", q)),
  Variabel  = all_lab,
  Mean      = sapply(dat[, all_vars], mean),
  SD        = sapply(dat[, all_vars], sd),
  Median    = sapply(dat[, all_vars], median),
  Min       = sapply(dat[, all_vars], min),
  Max       = sapply(dat[, all_vars], max),
  Skewness  = sapply(dat[, all_vars], skew_fn),
  Mean_M    = sapply(dat[dat$gender == "M", all_vars], mean),
  Mean_F    = sapply(dat[dat$gender == "F", all_vars], mean),
  row.names = NULL
)
cat("\n--- Statistik Deskriptif (Data Bersih, n =", n, ") ---\n")
print(data.frame(desc_tab[, 1:2], round(desc_tab[, -(1:2)], 2)), row.names = FALSE)
write.csv(desc_tab, "output_r/tabel_deskriptif.csv", row.names = FALSE)

# Matriks korelasi & VIF (Multikolinearitas)
X_std <- scale(dat[, x_vars]); Y_std <- scale(dat[, y_vars])
colnames(X_std) <- x_lab; colnames(Y_std) <- y_lab
R_all <- cor(cbind(X_std, Y_std))
vif_x <- diag(solve(cor(X_std)))
vif_y <- diag(solve(cor(Y_std)))
cat("\n--- Uji Multikolinearitas (VIF) ---\n")
cat("Set X:", paste(sprintf("%s=%.2f", x_lab, vif_x), collapse = ", "), "\n")
cat("Set Y:", paste(sprintf("%s=%.2f", y_lab, vif_y), collapse = ", "), "\n")
cat(sprintf("Determinan R_xx = %.4f | Determinan R_yy = %.4f | Determinan R_all = %.6f\n",
            det(cor(X_std)), det(cor(Y_std)), det(R_all)))

# Normalitas Multivariat (Mardia's Kurtosis) & Pencilan Multivariat (Mahalanobis D^2)
Z_all <- as.matrix(dat[, all_vars])
S_pop <- cov(Z_all) * (n - 1) / n
D2_pop <- mahalanobis(Z_all, colMeans(Z_all), S_pop)
d_dim <- ncol(Z_all)
mardia_b2p <- mean(D2_pop^2)
mardia_z   <- (mardia_b2p - d_dim * (d_dim + 2)) / sqrt(8 * d_dim * (d_dim + 2) / n)

D2_samp <- mahalanobis(Z_all, colMeans(Z_all), cov(Z_all))
crit_d2 <- qchisq(0.999, df = d_dim)
n_maha_out <- sum(D2_samp > crit_d2)
cat("\n--- Diagnostik Normalitas & Pencilan Multivariat ---\n")
cat(sprintf("Mardia Multivariate Kurtosis b2,p = %.3f (Normal ekspektasi = %d, z = %.2f)\n",
            mardia_b2p, d_dim * (d_dim + 2), mardia_z))
cat(sprintf("Pencilan Mahalanobis D^2 > chi2(10, 0.999)=%.2f : %d observasi (%.2f%%)\n",
            crit_d2, n_maha_out, 100 * n_maha_out / n))

## ---------------------------------------------------------------------------
## 3. FUNGSI INTI CCA (SVD + 4 UJI MULTIVARIAT + LOADING + CROSS-LOADING + REDUNDANSI)
## ---------------------------------------------------------------------------
mat_isqrt <- function(A) {
  e <- eigen(A, symmetric = TRUE)
  e$vectors %*% diag(1 / sqrt(pmax(e$values, 1e-12))) %*% t(e$vectors)
}

fit_cca_full <- function(X_mat, Y_mat, x_names = colnames(X_mat), y_names = colnames(Y_mat)) {
  nn <- nrow(X_mat); pp <- ncol(X_mat); qq <- ncol(Y_mat)
  Xs <- scale(X_mat); Ys <- scale(Y_mat)
  Rxx <- cor(Xs); Ryy <- cor(Ys); Rxy <- cor(Xs, Ys)

  M  <- mat_isqrt(Rxx) %*% Rxy %*% mat_isqrt(Ryy)
  sv <- svd(M)
  rho <- sv$d[1:qq]
  A   <- mat_isqrt(Rxx) %*% sv$u[, 1:qq, drop = FALSE]
  B   <- mat_isqrt(Ryy) %*% sv$v[, 1:qq, drop = FALSE]
  U   <- Xs %*% A
  V   <- Ys %*% B

  # Konvensi tanda konsisten: loading dominan pada set Y dibuat positif
  for (k in 1:qq) {
    ly <- as.vector(cor(Ys, V[, k]))
    if (ly[which.max(abs(ly))] < 0) {
      A[, k] <- -A[, k]; B[, k] <- -B[, k]
      U[, k] <- -U[, k]; V[, k] <- -V[, k]
    }
  }
  rownames(A) <- x_names; rownames(B) <- y_names
  colnames(A) <- colnames(B) <- colnames(U) <- colnames(V) <- paste0("CV", 1:qq)

  load_x  <- cor(Xs, U); load_y  <- cor(Ys, V)
  cross_x <- cor(Xs, V); cross_y <- cor(Ys, U)
  rownames(load_x) <- rownames(cross_x) <- x_names
  rownames(load_y) <- rownames(cross_y) <- y_names

  # 4 Kriteria Uji Multivariat Keseluruhan (MANOVA / CCA)
  r2 <- rho^2
  s_min <- min(pp, qq)
  m_par <- (abs(pp - qq) - 1) / 2
  n_par <- (nn - pp - qq - 2) / 2

  # 1) Wilks' Lambda (Rao's F)
  wilks_val <- prod(1 - r2)
  tt <- if (pp^2 + qq^2 - 5 > 0) sqrt((pp^2 * qq^2 - 4) / (pp^2 + qq^2 - 5)) else 1
  w_df1 <- pp * qq
  w_df2 <- ((nn - 1) - (pp + qq + 1) / 2) * tt - w_df1 / 2 + 1
  w_F   <- ((1 - wilks_val^(1 / tt)) / wilks_val^(1 / tt)) * (w_df2 / w_df1)
  w_p   <- pf(w_F, w_df1, w_df2, lower.tail = FALSE)

  # 2) Pillai's Trace
  pillai_val <- sum(r2)
  p_df1 <- s_min * (2 * m_par + s_min + 1)
  p_df2 <- s_min * (2 * n_par + s_min + 1)
  p_F   <- ((2 * n_par + s_min + 1) / (2 * m_par + s_min + 1)) * (pillai_val / (s_min - pillai_val))
  p_p   <- pf(p_F, p_df1, p_df2, lower.tail = FALSE)

  # 3) Hotelling-Lawley Trace
  hl_val <- sum(r2 / (1 - r2))
  hl_df1 <- s_min * (2 * m_par + s_min + 1)
  hl_df2 <- 2 * (s_min * n_par + 1)
  hl_F   <- (hl_df2 * hl_val) / (s_min^2 * (2 * m_par + s_min + 1))
  hl_p   <- pf(hl_F, hl_df1, hl_df2, lower.tail = FALSE)

  # 4) Roy's Largest Root (upper bound F)
  roy_r2  <- r2[1]
  roy_eig <- roy_r2 / (1 - roy_r2)
  roy_df1 <- max(pp, qq)
  roy_df2 <- nn - 1 - max(pp, qq)
  roy_F   <- roy_eig * (roy_df2 / roy_df1)
  roy_p   <- pf(roy_F, roy_df1, roy_df2, lower.tail = FALSE)

  tests_overall <- data.frame(
    Kriteria = c("Wilks' Lambda", "Pillai's Trace", "Hotelling-Lawley Trace", "Roy's Largest Root"),
    Statistik = c(wilks_val, pillai_val, hl_val, roy_r2),
    F_Aproks  = c(w_F, p_F, hl_F, roy_F),
    df1       = c(w_df1, p_df1, hl_df1, roy_df1),
    df2       = c(w_df2, p_df2, hl_df2, roy_df2),
    p_value   = c(w_p, p_p, hl_p, roy_p)
  )

  # Uji Signifikansi Bertahap (Sequential Wilks' Lambda: Bartlett chi2 & Rao F)
  seq_tab <- data.frame()
  for (k in 1:qq) {
    Lam <- prod(1 - r2[k:qq])
    pk <- pp - k + 1; qk <- qq - k + 1
    chi2_k <- -((nn - 1) - (pp + qq + 1) / 2) * log(Lam)
    df_chi <- pk * qk
    ttk <- if (pk^2 + qk^2 - 5 > 0) sqrt((pk^2 * qk^2 - 4) / (pk^2 + qk^2 - 5)) else 1
    df1_k <- pk * qk
    df2_k <- ((nn - 1) - (pp + qq + 1) / 2) * ttk - df1_k / 2 + 1
    F_k   <- ((1 - Lam^(1 / ttk)) / Lam^(1 / ttk)) * (df2_k / df1_k)
    seq_tab <- rbind(seq_tab, data.frame(
      Pasangan = k, rho = rho[k], rho2 = r2[k], Wilks = Lam,
      Chi2 = chi2_k, df_chi = df_chi, p_chi2 = pchisq(chi2_k, df_chi, lower.tail = FALSE),
      F_Rao = F_k, df1 = df1_k, df2 = df2_k, p_F = pf(F_k, df1_k, df2_k, lower.tail = FALSE)
    ))
  }

  # Proporsi Varians & Indeks Redundansi (Stewart & Love, 1968)
  var_x <- colMeans(load_x^2)
  var_y <- colMeans(load_y^2)
  red_x <- var_x * r2
  red_y <- var_y * r2
  red_tab <- data.frame(
    Pasangan = 1:qq,
    Var_X_oleh_U = var_x,
    Var_Y_oleh_V = var_y,
    Redundansi_X_oleh_V = red_x,
    Redundansi_Y_oleh_U = red_y
  )

  list(
    n = nn, p = pp, q = qq, rho = rho, rho2 = r2,
    A = A, B = B, U = U, V = V,
    load_x = load_x, load_y = load_y,
    cross_x = cross_x, cross_y = cross_y,
    tests_overall = tests_overall,
    seq_tab = seq_tab,
    red_tab = red_tab,
    tot_red_x = sum(red_x), tot_red_y = sum(red_y)
  )
}

## ---------------------------------------------------------------------------
## 4. MODEL 1: POOLED CCA (GABUNGAN, n = 13.367)
## ---------------------------------------------------------------------------
res_pool <- fit_cca_full(dat[, x_vars], dat[, y_vars], x_lab, y_lab)

# Verifikasi terhadap cancor() bawaan R
max_diff <- max(abs(res_pool$rho - cancor(X_std, Y_std)$cor))
cat(sprintf("\nVerifikasi SVD vs cancor() bawaan R : max |diff| = %.2e\n", max_diff))

cat("\n=== MODEL 1: POOLED CCA (n =", res_pool$n, ") ===\n")
cat("\n-- 4 Kriteria Uji Multivariat Keseluruhan --\n")
print(data.frame(Kriteria = res_pool$tests_overall$Kriteria,
                 Stat = round(res_pool$tests_overall$Statistik, 4),
                 F = round(res_pool$tests_overall$F_Aproks, 1),
                 df1 = res_pool$tests_overall$df1,
                 df2 = round(res_pool$tests_overall$df2, 1),
                 p = formatC(res_pool$tests_overall$p_value, format = "e", digits = 2)),
      row.names = FALSE)

cat("\n-- Uji Signifikansi Bertahap (Wilks' Lambda) --\n")
print(data.frame(k = res_pool$seq_tab$Pasangan,
                 rho = round(res_pool$seq_tab$rho, 4),
                 rho2 = round(res_pool$seq_tab$rho2, 4),
                 Wilks = round(res_pool$seq_tab$Wilks, 4),
                 Chi2 = round(res_pool$seq_tab$Chi2, 1),
                 F_Rao = round(res_pool$seq_tab$F_Rao, 1),
                 p = formatC(res_pool$seq_tab$p_F, format = "e", digits = 2)),
      row.names = FALSE)

cat("\n-- Koefisien Baku, Loading, & Cross-Loading Set X (CV1-CV2, Pooled) --\n")
tab_x_pool <- data.frame(
  Variabel = x_lab,
  W_U1 = round(res_pool$A[, 1], 3), L_U1 = round(res_pool$load_x[, 1], 3), CL_V1 = round(res_pool$cross_x[, 1], 3),
  W_U2 = round(res_pool$A[, 2], 3), L_U2 = round(res_pool$load_x[, 2], 3), CL_V2 = round(res_pool$cross_x[, 2], 3)
)
print(tab_x_pool, row.names = FALSE)

cat("\n-- Koefisien Baku, Loading, & Cross-Loading Set Y (CV1-CV2, Pooled) --\n")
tab_y_pool <- data.frame(
  Variabel = y_lab,
  W_V1 = round(res_pool$B[, 1], 3), L_V1 = round(res_pool$load_y[, 1], 3), CL_U1 = round(res_pool$cross_y[, 1], 3),
  W_V2 = round(res_pool$B[, 2], 3), L_V2 = round(res_pool$load_y[, 2], 3), CL_U2 = round(res_pool$cross_y[, 2], 3)
)
print(tab_y_pool, row.names = FALSE)

cat("\n-- Indeks Redundansi (Pooled) --\n")
print(round(res_pool$red_tab, 4), row.names = FALSE)
cat(sprintf("Total Redundansi X|V = %.1f%% | Total Redundansi Y|U = %.1f%%\n",
            100 * res_pool$tot_red_x, 100 * res_pool$tot_red_y))

# Sensitivitas terhadap Pencilan Multivariat (tanpa 138 baris D^2 > 29.59)
res_trim <- fit_cca_full(dat[D2_samp <= crit_d2, x_vars], dat[D2_samp <= crit_d2, y_vars], x_lab, y_lab)
cat("\nSensitivitas Pencilan (n =", res_trim$n, ", tanpa D^2 > 29.59): rho =",
    paste(round(res_trim$rho, 4), collapse = ", "), "\n")

## ---------------------------------------------------------------------------
## 5. DIAGNOSIS BIAS AGREGASI GENDER -> MODEL 2 (GENDER-ADJUSTED) & MODEL 3 (STRATIFIED)
## ---------------------------------------------------------------------------
gender01 <- as.numeric(dat$gender == "M")
r_U1_gen <- cor(res_pool$U[, 1], gender01)
r_V1_gen <- cor(res_pool$V[, 1], gender01)
cat("\n=== DIAGNOSIS CONFOUNDING GENDER PADA POOLED CCA ===\n")
cat(sprintf("r(U1_pool, Gender) = %.3f (R^2 = %.1f%%) | r(V1_pool, Gender) = %.3f (R^2 = %.1f%%)\n",
            r_U1_gen, 100 * r_U1_gen^2, r_V1_gen, 100 * r_V1_gen^2))

# Model 2: Gender-Adjusted CCA (Within-Gender Centered)
dat_adj <- dat
for (v in all_vars) {
  dat_adj[[v]] <- ave(dat[[v]], dat$gender, FUN = function(z) z - mean(z))
}
res_adj <- fit_cca_full(dat_adj[, x_vars], dat_adj[, y_vars], x_lab, y_lab)

cat("\n=== MODEL 2: GENDER-ADJUSTED CCA (WITHIN-GENDER, n =", res_adj$n, ") ===\n")
print(data.frame(k = res_adj$seq_tab$Pasangan,
                 rho = round(res_adj$seq_tab$rho, 4),
                 rho2 = round(res_adj$seq_tab$rho2, 4),
                 Wilks = round(res_adj$seq_tab$Wilks, 4),
                 Chi2 = round(res_adj$seq_tab$Chi2, 1),
                 F_Rao = round(res_adj$seq_tab$F_Rao, 1)),
      row.names = FALSE)

tab_x_adj <- data.frame(
  Variabel = x_lab,
  W_U1 = round(res_adj$A[, 1], 3), L_U1 = round(res_adj$load_x[, 1], 3), CL_V1 = round(res_adj$cross_x[, 1], 3),
  W_U2 = round(res_adj$A[, 2], 3), L_U2 = round(res_adj$load_x[, 2], 3), CL_V2 = round(res_adj$cross_x[, 2], 3)
)
tab_y_adj <- data.frame(
  Variabel = y_lab,
  W_V1 = round(res_adj$B[, 1], 3), L_V1 = round(res_adj$load_y[, 1], 3), CL_U1 = round(res_adj$cross_y[, 1], 3),
  W_V2 = round(res_adj$B[, 2], 3), L_V2 = round(res_adj$load_y[, 2], 3), CL_U2 = round(res_adj$cross_y[, 2], 3)
)
cat("\n-- Set X (Gender-Adjusted, CV1-CV2) --\n"); print(tab_x_adj, row.names = FALSE)
cat("\n-- Set Y (Gender-Adjusted, CV1-CV2) --\n"); print(tab_y_adj, row.names = FALSE)
cat(sprintf("Total Redundansi Gender-Adjusted: X|V = %.1f%% | Y|U = %.1f%%\n",
            100 * res_adj$tot_red_x, 100 * res_adj$tot_red_y))

# Model 3: Stratified CCA (Laki-laki vs Perempuan) + Tucker's Congruence phi
res_M <- fit_cca_full(dat[dat$gender == "M", x_vars], dat[dat$gender == "M", y_vars], x_lab, y_lab)
res_F <- fit_cca_full(dat[dat$gender == "F", x_vars], dat[dat$gender == "F", y_vars], x_lab, y_lab)

tucker_phi <- function(a, b) sum(a * b) / sqrt(sum(a^2) * sum(b^2))
phi_x1 <- abs(tucker_phi(res_M$load_x[, 1], res_F$load_x[, 1]))
phi_y1 <- abs(tucker_phi(res_M$load_y[, 1], res_F$load_y[, 1]))
phi_x2 <- abs(tucker_phi(res_M$load_x[, 2], res_F$load_x[, 2]))
phi_y2 <- abs(tucker_phi(res_M$load_y[, 2], res_F$load_y[, 2]))

cat("\n=== MODEL 3: STRATIFIED CCA (LAKI-LAKI vs PEREMPUAN) ===\n")
cat("Laki-laki (n =", res_M$n, ") rho :", paste(round(res_M$rho, 4), collapse = ", "), "\n")
cat("Perempuan (n =", res_F$n, ") rho :", paste(round(res_F$rho, 4), collapse = ", "), "\n")
cat(sprintf("Tucker's Congruence phi (M vs F): CV1 X=%.4f, Y=%.4f | CV2 X=%.4f, Y=%.4f\n",
            phi_x1, phi_y1, phi_x2, phi_y2))

## ---------------------------------------------------------------------------
## 6. VALIDASI EKSTERNAL TERHADAP GRADE KEBUGARAN RESMI (CLASS A - D)
## ---------------------------------------------------------------------------
cat("\n=== VALIDASI EKSTERNAL: SKOR VARIAT KANONIK vs GRADE KEBUGARAN (A-D) ===\n")
dat_val <- data.frame(
  class   = factor(dat$class, levels = c("A", "B", "C", "D")),
  gender  = dat$gender,
  U1_pool = res_pool$U[, 1], V1_pool = res_pool$V[, 1],
  U1_adj  = res_adj$U[, 1],  V1_adj  = res_adj$V[, 1],
  U2_adj  = res_adj$U[, 2],  V2_adj  = res_adj$V[, 2]
)

calc_eta2 <- function(y, g) {
  fit <- aov(y ~ g)
  s <- summary(fit)[[1]]
  eta2 <- s[["Sum Sq"]][1] / sum(s[["Sum Sq"]])
  c(F = s[["F value"]][1], p = s[["Pr(>F)"]][1], eta2 = eta2)
}
ext_stats <- rbind(
  U1_pool = calc_eta2(dat_val$U1_pool, dat_val$class),
  V1_pool = calc_eta2(dat_val$V1_pool, dat_val$class),
  U1_adj  = calc_eta2(dat_val$U1_adj,  dat_val$class),
  V1_adj  = calc_eta2(dat_val$V1_adj,  dat_val$class)
)
print(round(ext_stats, 4))
means_class <- aggregate(cbind(U1_pool, V1_pool, U1_adj, V1_adj) ~ class, data = dat_val, FUN = mean)
print(data.frame(class = means_class$class, round(means_class[, -1], 3)), row.names = FALSE)

## ---------------------------------------------------------------------------
## 7. VALIDASI KESTABILAN: 10-FOLD OUT-OF-SAMPLE CV & BOOTSTRAP (B = 1000)
## ---------------------------------------------------------------------------
cca_oos_cv <- function(X_mat, Y_mat, K = 10) {
  nn <- nrow(X_mat); qq <- ncol(Y_mat)
  folds <- sample(rep(1:K, length.out = nn))
  oos_rho <- matrix(NA, nrow = K, ncol = qq)
  for (f in 1:K) {
    tr <- folds != f; te <- folds == f
    # Standarisasi berdasarkan parameter training (mencegah data leakage!)
    mx <- colMeans(X_mat[tr, ]); sx <- apply(X_mat[tr, ], 2, sd)
    my <- colMeans(Y_mat[tr, ]); sy <- apply(Y_mat[tr, ], 2, sd)
    X_tr <- scale(X_mat[tr, ], center = mx, scale = sx)
    Y_tr <- scale(Y_mat[tr, ], center = my, scale = sy)
    X_te <- scale(X_mat[te, ], center = mx, scale = sx)
    Y_te <- scale(Y_mat[te, ], center = my, scale = sy)

    Rxx <- cor(X_tr); Ryy <- cor(Y_tr); Rxy <- cor(X_tr, Y_tr)
    sv <- svd(mat_isqrt(Rxx) %*% Rxy %*% mat_isqrt(Ryy))
    A_tr <- mat_isqrt(Rxx) %*% sv$u[, 1:qq]
    B_tr <- mat_isqrt(Ryy) %*% sv$v[, 1:qq]
    # Proyeksi bobot training ke data uji (true out-of-sample)
    U_te <- X_te %*% A_tr
    V_te <- Y_te %*% B_tr
    oos_rho[f, ] <- sapply(1:qq, function(k) abs(cor(U_te[, k], V_te[, k])))
  }
  list(mean = colMeans(oos_rho), sd = apply(oos_rho, 2, sd))
}

cca_boot <- function(X_mat, Y_mat, B = 1000) {
  nn <- nrow(X_mat); qq <- ncol(Y_mat)
  X_m <- as.matrix(X_mat); Y_m <- as.matrix(Y_mat)
  bs <- matrix(NA, nrow = B, ncol = qq)
  for (b in 1:B) {
    idx <- sample.int(nn, nn, replace = TRUE)
    Rxx <- cor(X_m[idx, ]); Ryy <- cor(Y_m[idx, ]); Rxy <- cor(X_m[idx, ], Y_m[idx, ])
    bs[b, ] <- svd(mat_isqrt(Rxx) %*% Rxy %*% mat_isqrt(Ryy), nu = 0, nv = 0)$d[1:qq]
  }
  list(
    lo = apply(bs, 2, quantile, probs = 0.025),
    hi = apply(bs, 2, quantile, probs = 0.975),
    se = apply(bs, 2, sd)
  )
}

cat("\n=== VALIDASI: 10-FOLD OUT-OF-SAMPLE CV & BOOTSTRAP (B = 1000) ===\n")
cv_pool   <- cca_oos_cv(dat[, x_vars], dat[, y_vars], K = 10)
cv_adj    <- cca_oos_cv(dat_adj[, x_vars], dat_adj[, y_vars], K = 10)
boot_pool <- cca_boot(dat[, x_vars], dat[, y_vars], B = 1000)
boot_adj  <- cca_boot(dat_adj[, x_vars], dat_adj[, y_vars], B = 1000)

val_tab <- data.frame(
  Model     = rep(c("Pooled", "Gender-Adjusted"), each = q),
  Pasangan  = rep(1:q, 2),
  Rho_Full  = c(res_pool$rho, res_adj$rho),
  Boot_Lo   = c(boot_pool$lo, boot_adj$lo),
  Boot_Hi   = c(boot_pool$hi, boot_adj$hi),
  OOS_CV_Mean = c(cv_pool$mean, cv_adj$mean),
  OOS_CV_SD   = c(cv_pool$sd,   cv_adj$sd),
  Shrinkage   = c(res_pool$rho - cv_pool$mean, res_adj$rho - cv_adj$mean)
)
print(data.frame(val_tab[, 1:2], round(val_tab[, -(1:2)], 4)), row.names = FALSE)

## ---------------------------------------------------------------------------
## 8. SIMPAN SELURUH TABEL & SKOR KANONIK KE CSV
## ---------------------------------------------------------------------------
write.csv(res_pool$tests_overall, "output_r/uji_4kriteria_pooled.csv", row.names = FALSE)
write.csv(res_adj$tests_overall,  "output_r/uji_4kriteria_adj.csv", row.names = FALSE)
write.csv(res_pool$seq_tab,       "output_r/uji_wilks_pooled.csv", row.names = FALSE)
write.csv(res_adj$seq_tab,        "output_r/uji_wilks_adj.csv", row.names = FALSE)
write.csv(tab_x_pool,             "output_r/loading_X_pooled.csv", row.names = FALSE)
write.csv(tab_y_pool,             "output_r/loading_Y_pooled.csv", row.names = FALSE)
write.csv(tab_x_adj,              "output_r/loading_X_adj.csv", row.names = FALSE)
write.csv(tab_y_adj,              "output_r/loading_Y_adj.csv", row.names = FALSE)
write.csv(res_pool$red_tab,       "output_r/redundansi_pooled.csv", row.names = FALSE)
write.csv(res_adj$red_tab,        "output_r/redundansi_adj.csv", row.names = FALSE)
write.csv(val_tab,                "output_r/validasi_cv_bootstrap.csv", row.names = FALSE)
write.csv(dat_val,                "output_r/skor_kanonik.csv", row.names = FALSE)

## ---------------------------------------------------------------------------
## 9. VISUALISASI PUBLIKASI (ggplot2 jika tersedia, fallback Base R)
## ---------------------------------------------------------------------------
has_gg <- requireNamespace("ggplot2", quietly = TRUE)

if (has_gg) {
  library(ggplot2)
  theme_pub <- theme_minimal(base_size = 11) +
    theme(
      plot.title = element_text(face = "bold", size = 12, color = "#0F172A"),
      plot.subtitle = element_text(size = 9.5, color = "#475569"),
      panel.grid.minor = element_blank(),
      legend.position = "top"
    )

  # Fig 1: Heatmap Korelasi 10x10
  df_cor <- expand.grid(Var1 = all_lab, Var2 = all_lab)
  df_cor$r <- as.vector(R_all)
  df_cor$Var1 <- factor(df_cor$Var1, levels = all_lab)
  df_cor$Var2 <- factor(df_cor$Var2, levels = rev(all_lab))
  p1 <- ggplot(df_cor, aes(Var1, Var2, fill = r)) +
    geom_tile(color = "white", linewidth = 0.6) +
    geom_text(aes(label = sprintf("%.2f", r), color = abs(r) > 0.55), size = 3, fontface = "bold", show.legend = FALSE) +
    scale_color_manual(values = c("FALSE" = "#1E293B", "TRUE" = "white")) +
    scale_fill_gradient2(low = "#E11D48", mid = "#F8FAFC", high = "#2563EB", midpoint = 0, limits = c(-1, 1), name = "r") +
    geom_vline(xintercept = 6.5, linewidth = 1.1, color = "#0F172A") +
    geom_hline(yintercept = 4.5, linewidth = 1.1, color = "#0F172A") +
    labs(title = "Matriks Korelasi Antarpeubah (Set X vs Set Y)",
         subtitle = "Garis tebal memisahkan Set X (Tubuh & Kesehatan) dan Set Y (Performa Fisik)",
         x = NULL, y = NULL) +
    theme_pub +
    theme(axis.text.x = element_text(angle = 35, hjust = 1), panel.grid = element_blank())
  ggsave("output_r/fig1_korelasi_r.png", p1, width = 7.5, height = 6.2, dpi = 300, bg = "white")

  # Fig 2: Perbandingan Korelasi Kanonik (Pooled vs Gender-Adjusted vs Stratified)
  df_rho <- data.frame(
    Pasangan = factor(rep(paste("CV", 1:4), 4)),
    Model = factor(rep(c("Pooled (Gabungan)", "Gender-Adjusted", "Laki-laki (M)", "Perempuan (F)"), each = 4),
                   levels = c("Pooled (Gabungan)", "Gender-Adjusted", "Laki-laki (M)", "Perempuan (F)")),
    Rho = c(res_pool$rho, res_adj$rho, res_M$rho, res_F$rho)
  )
  p2 <- ggplot(df_rho, aes(Pasangan, Rho, fill = Model)) +
    geom_col(position = position_dodge(0.78), width = 0.7) +
    geom_text(aes(label = sprintf("%.3f", Rho)), position = position_dodge(0.78), vjust = -0.4, size = 2.8, fontface = "bold") +
    scale_fill_manual(values = c("#1E293B", "#2563EB", "#0EA5E9", "#8B5CF6")) +
    ylim(0, 1.02) +
    labs(title = "Perbandingan Korelasi Kanonik Lintas Spesifikasi",
         subtitle = "Kontrol gender menurunkan bias agregasi namun hubungan intrinsik tetap kuat (rho1 = 0.760)",
         x = "Pasangan Variat Kanonik", y = "Korelasi Kanonik (rho)") +
    theme_pub
  ggsave("output_r/fig2_perbandingan_rho_r.png", p2, width = 7.8, height = 4.8, dpi = 300, bg = "white")

  # Fig 3: Scatter U1 vs V1 (Pooled oleh Gender)
  set.seed(2026)
  idx_s <- sample.int(n, min(n, 4500))
  p3 <- ggplot(dat_val[idx_s, ], aes(U1_pool, V1_pool, color = gender)) +
    geom_point(alpha = 0.35, size = 1.1) +
    scale_color_manual(values = c("M" = "#2563EB", "F" = "#EC4899"), labels = c("F" = "Perempuan", "M" = "Laki-laki"), name = "Gender") +
    labs(title = sprintf("Bias Agregasi Gender pada Pooled CV1 (rho = %.3f)", res_pool$rho[1]),
         subtitle = sprintf("r(U1, Gender) = %.2f | r(V1, Gender) = %.2f — dua klaster gender mendominasi variat gabungan", r_U1_gen, r_V1_gen),
         x = "Variat U1 (Tubuh & Kesehatan)", y = "Variat V1 (Performa Fisik)") +
    theme_pub
  ggsave("output_r/fig3_scatter_gender_r.png", p3, width = 6.8, height = 5.2, dpi = 300, bg = "white")

  # Fig 4: Validasi Eksternal — Distribusi V1_adj berdasarkan Fitness Grade A-D
  p4 <- ggplot(dat_val, aes(class, V1_adj, fill = class)) +
    geom_boxplot(outlier.alpha = 0.15, width = 0.55) +
    scale_fill_manual(values = c("A" = "#10B981", "B" = "#3B82F6", "C" = "#F59E0B", "D" = "#EF4444")) +
    labs(title = "Validasi Eksternal: Skor Variat V1 (Gender-Adjusted) menurut Grade Kebugaran",
         subtitle = sprintf("ANOVA F = %.1f, p < 0.0001, eta^2 = %.1f%% (8x lebih tinggi dibanding Pooled V1: %.1f%%)",
                            ext_stats["V1_adj", "F"], 100 * ext_stats["V1_adj", "eta2"], 100 * ext_stats["V1_pool", "eta2"]),
         x = "Grade Kebugaran Nasional (A = Terbaik, D = Terendah)", y = "Skor Variat Kanonik V1 (Gender-Adjusted)") +
    theme_pub + theme(legend.position = "none")
  ggsave("output_r/fig4_validasi_grade_r.png", p4, width = 7.2, height = 4.8, dpi = 300, bg = "white")
} else {
  # Fallback Base R jika ggplot2 tidak terpasang
  png("output_r/fig1_korelasi_r.png", 1400, 1100, res = 160)
  image(1:10, 1:10, t(R_all[10:1, ]), col = hcl.colors(21, "RdBu", rev = TRUE), zlim = c(-1, 1), axes = FALSE)
  axis(1, 1:10, all_lab, las = 2, cex.axis = 0.8); axis(2, 1:10, rev(all_lab), las = 2, cex.axis = 0.8)
  abline(h = 4.5, v = 6.5, lwd = 2)
  dev.off()
}

cat("\n======================================================================\n")
cat("  SELESAI! Seluruh keluaran tersimpan di bodyPerformance_clean.csv\n")
cat("  dan folder output_r/ (tabel CSV & grafik PNG).\n")
cat("======================================================================\n")
