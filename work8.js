/* Averin, the eye clinic from 26 Dec, brought back as the thirteenth project (1 Jan). Reuses its WORK entry from work.js and adds what the v2 case study needs.
   Users and pains are concept assumptions, not research. No wireframes for this one, so the Structure section is skipped. */
{
  const w = WORK.find(x => x.id === 'averin');
  if (w) {
    Object.assign(w, { path: 'averin/index.html', kind: 'Eye clinic website with booking', c: '#0A2A32' });
    CASE.averin = {
      lay: 'b', facts: [['Role', 'Product design, UX, UI and the build'], ['Type', 'Self-started concept, 2026'], ['Platform', 'Phone first, works on desktop'], ['Status', 'A working build you can open']],
      users: [['Someone who noticed a change', 'Sight has gone blurry or menus are harder to read, and they are a little worried.', ['To know which visit to book', 'The price before any form']], ['A glasses or lens wearer', 'Needs new glasses or a lens refill.', ['To try frames before coming in', 'Lenses priced by the days they wear them']]],
      pains: [['Which visit is it?', 'A list of services that only staff understand.'], ['What will it cost?', 'Prices found at the desk.'], ['Is this urgent?', 'Flashes or pain need a call, not a booking.'], ['What happens in the room?', 'Nobody says until you are there.']],
      uflow: [['Opens Averin'], ['Picks what brings them in'], ['Sees the suggested visit, its price and free times'], ['Sudden change, flashes or pain?', 'd'], ['Calls the clinic the same day', 'y'], ['Books the suggested visit', 'n']],
      ia: ['Averin', [['Home', ['What brings you in', 'See a condition', 'Next free times']], ['Visits', ['Visits and prices', 'What happens in 45 minutes', 'Before you come in']], ['Glasses', ['One choice at a time', 'Try them on']], ['Contact lenses', ['Priced by days worn']], ['Eye drops', ['When to see a doctor instead']], ['Find us', ['Address and hours']]]],
      iaPic: ['av-6', 'Visits and prices on one screen, with one visit opened to show what happens in the room.'],
      sys: { colors: [['#0A2A32', 'Deep sea'], ['#F6F9F9', 'Paper'], ['#A9481C', 'Copper'], ['#36545C', 'Quiet text'], ['#D5E6E9', 'Mist'], ['#58CBD8', 'Light']], fonts: [['Geologica', 'Geologica:wght@300..700', 'Everything, from the headline to the prices']], parts: ['Reason picker with photos', 'Suggested visit card', 'Next free times', 'Condition slider', 'Visit and price list', 'Urgent help line'] },
      tx: '#58CBD8'
    };
    Object.assign(MORE.gal, { averin: [['Booking', ['av-1', 'av-2', 'av-6', 'av-7', 'av-4']], ['Eye care', ['av-3', 'av-5', 'av-8', 'av-9']]] });
    Object.assign(MORE.cap, { 'av-1': 'Home: a light moves across a real eye, as it does in an exam', 'av-2': 'What can we help with: six plain reasons, and a visit is suggested with its next free times', 'av-6': 'Visits and prices at the clinic, one opened to show what happens', 'av-7': 'Visits that work by video, with their own prices', 'av-4': 'What happens in 45 minutes, step by step', 'av-3': 'See what a condition looks like: drag the line between clear sight and the condition', 'av-5': 'Glasses, one choice at a time, with the price as you go', 'av-8': 'Your size is already on your glasses: read three numbers off the arm', 'av-9': 'On the shelf: drops, gels and wipes, and when to get a prescription' });
    Object.assign(MORE.journ, { averin: [['Worried, to booked', 'From what feels wrong to a booked visit.', [
      ['av-m1', 'A light crosses a real eye', 'The opening shows what an exam feels like.'],
      ['av-m2', 'Say what brings you in', 'Six plain reasons. Picking one suggests a visit and its next free times.'],
      ['av-m3', 'One price, and what happens', 'Every visit and price on one screen, with the next free times.'],
      ['av-m4', 'What happens in 45 minutes', 'Drag along the visit to see each part.'],
      ['av-m5', 'Lenses for the days you wear them', 'Pick your days and the price follows.']]]] });
  }
}
