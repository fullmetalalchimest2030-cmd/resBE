exports.toPerfilDTO = (perfil) => ({
  fechaNacimiento: perfil.fecha_nacimiento,
  alergias: perfil.preferencias_alergicas,
  canal: perfil.canal_preferido,
  puntos: perfil.puntos_lealtad,
});
