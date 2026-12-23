// The Christmas tree, cut out of the pixel room.
window.TREE_SRC = "images/tree-px.png";
window.drawTree = function (canvas) {
  canvas.width = 800; canvas.height = 1000;
  const img = new Image();
  img.onload = () => { const g = canvas.getContext("2d"); g.imageSmoothingEnabled = false; g.drawImage(img, 0, 0); };
  img.src = window.TREE_SRC;
};
