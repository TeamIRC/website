// Only advertise variants that exist. Other URLs supplied by the editor use src alone.
const stands = [512, 800, 1038, 1512];
const photos: Record<string, { width: number; height: number; widths: number[] }> = {
  '/contents/association-equipe.webp': { width: 610, height: 381, widths: [456, 610, 912, 1220] },
  '/contents/association-atelier.webp': { width: 610, height: 406, widths: [456, 610, 912, 1001] },
  '/contents/quiz_des_ecrans.webp': { width: 1038, height: 692, widths: stands },
  '/contents/game_design.webp': { width: 1038, height: 692, widths: stands },
  '/contents/storyboard.webp': { width: 1038, height: 649, widths: stands },
  '/contents/apprenti_streamer.webp': { width: 1038, height: 649, widths: stands },
  '/contents/citoyennete.webp': { width: 1038, height: 1221, widths: stands },
};

export function responsiveImage(src: string, sizes: string, width: number, height: number) {
  const photo = photos[src];
  if (!photo) return { width, height, src };

  const srcset = photo.widths.map(w => {
    const url = w === photo.width ? src : src.replace('.webp', `-${w}.webp`);
    return `${url} ${w}w`;
  }).join(', ');
  return { width: photo.width, height: photo.height, sizes, srcset, src };
}
