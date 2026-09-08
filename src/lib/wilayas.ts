/**
 * The 69 wilayas of Algeria, in official numbering order.
 *
 * 48 until the 2019 reform, which promoted ten southern districts (49–58); 58
 * until law 26-06 of 4 April 2026, which created eleven more. Presidential
 * decree 26-206 of 25 May 2026 fixed their names, seats and numbers (59–69);
 * the transfer of competences to the new walis runs to 31 December 2026.
 *
 * The sign-up and profile forms each used to carry their own list of eight,
 * which meant most of the country could not say where they were, and the two
 * lists did not even agree with one another.
 *
 * Ordered by wilaya number rather than alphabetically, which is how Algerians
 * read them — 16 is Alger whatever the alphabet says.
 */
export const WILAYAS = [
  'Adrar', 'Chlef', 'Laghouat', 'Oum El Bouaghi', 'Batna', 'Béjaïa', 'Biskra',
  'Béchar', 'Blida', 'Bouira', 'Tamanrasset', 'Tébessa', 'Tlemcen', 'Tiaret',
  'Tizi Ouzou', 'Alger', 'Djelfa', 'Jijel', 'Sétif', 'Saïda', 'Skikda',
  'Sidi Bel Abbès', 'Annaba', 'Guelma', 'Constantine', 'Médéa', 'Mostaganem',
  "M'Sila", 'Mascara', 'Ouargla', 'Oran', 'El Bayadh', 'Illizi',
  'Bordj Bou Arréridj', 'Boumerdès', 'El Tarf', 'Tindouf', 'Tissemsilt',
  'El Oued', 'Khenchela', 'Souk Ahras', 'Tipaza', 'Mila', 'Aïn Defla',
  'Naâma', 'Aïn Témouchent', 'Ghardaïa', 'Relizane', 'Timimoun',
  'Bordj Badji Mokhtar', 'Ouled Djellal', 'Béni Abbès', 'In Salah',
  'In Guezzam', 'Touggourt', 'Djanet', "El M'Ghair", 'El Meniaa',
  // 59–69, created by law 26-06 (4 April 2026).
  'Aflou', 'Barika', 'El Kantara', 'Bir El Ater', 'El Aricha',
  'Ksar Chellala', 'Aïn Ouessara', 'Messaad', 'Ksar El Boukhari',
  'Bou Saâda', 'El Abiodh Sidi Cheikh',
] as const

/** Shown on the sign-in panel; kept here so it cannot drift from the list. */
export const WILAYA_COUNT = WILAYAS.length
