// Food names are from the cafe menu photo. Drink names and other details are examples.
// Verify prices, ingredients, dietary marks and tags before setting this to false.
const sampleMenu = true;

const menu = [
  {
    id: "indian",
    title: "Indian",
    intro: "The first drops of rain bring the scent of roasted spices.",
    groups: [
      {
        title: "Street Bites",
        dishes: [
          { name: "Ragda Pani Puri", description: "Crisp puris, warm white peas and tangy mint water.", price: 145, veg: true, tag: "Chef's Special" }
        ]
      },
      {
        title: "Platters",
        dishes: [
          { name: "Smoked Cottage Cheese Platter with Laccha Paratha", description: "Smoky paneer served with flaky, layered paratha.", price: 345, veg: true },
          { name: "Litti Chokha Platter", description: "Roasted wheat rounds filled with sattu, served with spiced mashed vegetables.", price: 275, veg: true }
        ]
      }
    ]
  },
  {
    id: "continental",
    title: "Continental",
    intro: "By the window, a bubbling bake arrives at the table.",
    groups: [
      {
        title: "Starters",
        dishes: [
          { name: "Crispy Blossom", description: "A golden, petal-shaped onion with a creamy dip.", price: 195, veg: true }
        ]
      },
      {
        title: "Oven Bakes",
        dishes: [
          { name: "Lasagna", description: "Layers of pasta, rich tomato sauce and bubbling cheese.", price: 325, veg: true }
        ]
      }
    ]
  },
  {
    id: "chinese",
    title: "Chinese",
    intro: "A hot wok sizzles in time with the rain on the roof.",
    groups: [
      {
        title: "Starters",
        dishes: [
          { name: "Bang Bang Cauliflower", description: "Crisp cauliflower tossed in a sweet chilli glaze.", price: 225, veg: true, tag: "Spicy" }
        ]
      },
      {
        title: "Noodles",
        dishes: [
          { name: "Tandoori Chowmein", description: "Wok-tossed noodles with vegetables and smoky tandoori spices.", price: 245, veg: true, tag: "Spicy" }
        ]
      }
    ]
  },
  {
    id: "desserts",
    title: "Desserts",
    intro: "The rain lets up, but there’s time for one more spoonful.",
    groups: [
      {
        title: "From the Bakery",
        dishes: [
          { name: "St. Sebastian Cheesecake", description: "A caramelised top gives way to a soft, custardy centre.", price: 275, veg: false },
          { name: "Pull-Me-Up Dutch Truffle Cake", description: "Chocolate sponge under a cascade of dark ganache.", price: 295, veg: false, tag: "Chef's Special" }
        ]
      }
    ]
  },
  {
    id: "drinks",
    title: "Drinks",
    intro: "Hear the ice clink or linger over a warm cup.",
    groups: [
      {
        title: "Cold Drinks",
        dishes: [
          { name: "Watermelon Mint Cooler", description: "Watermelon, fresh mint and a squeeze of lime over ice.", price: 165, veg: true },
          { name: "Classic Cold Coffee", description: "Chilled coffee blended with milk.", price: 185, veg: true }
        ]
      },
      {
        title: "Hot Drinks",
        dishes: [
          { name: "Masala Chai", description: "Black tea simmered with milk, ginger and cardamom.", price: 95, veg: true },
          { name: "Cappuccino", description: "Espresso with steamed milk and a layer of foam.", price: 145, veg: true }
        ]
      }
    ]
  }
];
