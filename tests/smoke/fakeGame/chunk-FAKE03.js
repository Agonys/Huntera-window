export function drawIcon(itemId, canvas) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 64;
  sprite.getContext('2d').fillRect(0, 0, 32, 32);
  sprite.toBlob((blob) => { canvas.style.backgroundImage = `url("${URL.createObjectURL(blob)}")`; });
  return () => {};
}
