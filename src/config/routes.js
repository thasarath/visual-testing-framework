const approveBaseline = process.argv.includes("--approve-baseline");

module.exports = [
  { name: "homepage", path: "/" },
  { name: "product", path: "/collections/yoga-new.html" },
  { name: "cart", path: "/checkout/cart/" },
];
