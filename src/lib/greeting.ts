/** «Buongiorno» fino alle 18, poi «Buonasera» (stessa regola dell'app per telefono). */
export const greetingFor = (date: Date): 'Buongiorno' | 'Buonasera' =>
  date.getHours() >= 18 || date.getHours() < 4 ? 'Buonasera' : 'Buongiorno';
