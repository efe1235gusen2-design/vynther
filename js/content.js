/* =====================================================================
   İÇERİK KATMANI — sitedeki tüm yazı ve bağlantılar burada düzenlenir.
   Yalnızca kullanıcının verdiği bilgiler yazıldı; köşeli parantezli [..] satırlar yer tutucudur.
   Alanlar:  t = başlık, n = küçük not, u = bağlantı (boşsa tıklanamaz)
   `skin` panelin görsel sunumunu seçer (css/styles.css içindeki .skin-*).
   ===================================================================== */
window.CONTENT = {
  parsomen: { label: "Parşömen", title: "Hakkımda", skin: "parchment",
    items: [
      { t: "Ben vynther_.", n: "Üç platformda içerik üreten, kendi halinde biriyim." },
      { t: "Kendi sitemde denemeler yapıyorum.", n: "Alan adı satışı, oyunlar, Minecraft sunucu reklamları ve sunucu paketleri." },
      { t: "Kendi Minecraft launcher'ım var.", n: "Oyun ve sunucu tarafında yaptığım işlerin bir parçası." }
    ] },
  muhur: { label: "Kraliyet mührü", title: "İletişim", skin: "wax",
    items: [
      { t: "Discord: vynther_", n: "Kullanıcı adım" },
      { t: "info.itz.death.mee@gmail.com", n: "E-posta", u: "mailto:info.itz.death.mee@gmail.com" }
    ] },
  harita: { label: "Harita", title: "Sosyal medya", skin: "map",
    items: [
      { t: "YouTube", n: "@vynther_v2", u: "https://www.youtube.com/@vynther_v2" },
      { t: "TikTok", n: "@vynther_v1", u: "https://www.tiktok.com/@vynther_v1" },
      { t: "Instagram", n: "@vynther_", u: "https://www.instagram.com/vynther_/" },
      { t: "Kick", n: "Ara sıra yayın", u: "https://kick.com/vynther" }
    ] },
  kilic: { label: "Kılıç", title: "Projelerim", skin: "sword",
    items: [
      { t: "Sekizinci Müşteri", n: "3D korku oyunu", u: "https://www.mia-entertainment.com.tr/sekizinci-musteri" },
      { t: "Minecraft Launcher", n: "Kendi Minecraft launcher'ım", u: "https://www.mia-entertainment.com.tr/mc-launcher" }
    ] },
  kitap: { label: "Kitap", title: "En sevdiğim romanlar", skin: "book",
    items: [
      { t: "Kalp Muhafızı 1", n: "Beyza Alkoç" },
      { t: "Kalp Muhafızı 2", n: "Beyza Alkoç" },
      { t: "No.26", n: "Beyza Alkoç" },
      { t: "Daire 7", n: "Beyza Alkoç" }
    ] },
  tac: { label: "Taç", title: "Özel bölüm", skin: "crown",
    /* Gerçek bir kilit/parola sistemi YOK; yalnızca görsel olarak mühürlü bir bölüm. */
    items: [{ t: "Gizli kayıt", n: "Merak edene küçük bir sürpriz", u: "https://youtu.be/dQw4w9WgXcQ" }] },
  /* Kalkan panel açmaz; doğrudan bu adresi yeni sekmede açar. */
  kalkan: { label: "Kalkan: Mia Entertainment", title: "Mia Entertainment", url: "https://www.mia-entertainment.com.tr" },
  mektup: { label: "Mektup", title: "Mesaj / E-posta", skin: "letter",
    items: [{ t: "Bana yaz", n: "info.itz.death.mee@gmail.com", u: "mailto:info.itz.death.mee@gmail.com" }] }
};
