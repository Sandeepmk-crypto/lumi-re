import Map "mo:core/Map";
import List "mo:core/List";
import Order "mo:core/Order";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Array "mo:core/Array";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Principal "mo:core/Principal";

import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Stripe "stripe/stripe";
import OutCall "http-outcalls/outcall";

// Use data migration on upgrades

actor {
  // Initialize the access control system
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Types

  public type Product = {
    id : Nat;
    name : Text;
    category : Text;
    subcategory : Text;
    price : Nat;
    originalPrice : Nat;
    images : [Text];
    description : Text;
    sizes : [Text];
    colors : [Text];
    rating : Float;
    reviewCount : Nat;
    isNew : Bool;
    isTrending : Bool;
  };

  module Product {
    public func compare(product1 : Product, product2 : Product) : Order.Order {
      Nat.compare(product1.id, product2.id);
    };
  };

  public type CartItem = {
    productId : Nat;
    quantity : Nat;
    size : Text;
    color : Text;
  };

  public type UserProfile = {
    displayName : Text;
    stylePreferences : [Text];
    sizePreferences : [Text];
  };

  public type OrderItem = {
    productId : Nat;
    quantity : Nat;
    size : Text;
    color : Text;
    price : Nat;
  };

  public type OrderStatus = {
    #pending;
    #confirmed;
    #delivered;
    #cancelled;
  };

  public type PaymentMethod = {
    #stripe;
    #cod;
  };

  public type Order = {
    id : Nat;
    userPrincipal : Principal;
    items : [OrderItem];
    totalAmount : Nat;
    paymentMethod : PaymentMethod;
    status : OrderStatus;
    createdAt : Int;
  };

  // Persistent storage
  let products = Map.empty<Nat, Product>();
  let cart = Map.empty<Principal, [CartItem]>();
  let wishlists = Map.empty<Principal, [Nat]>();
  let profiles = Map.empty<Principal, UserProfile>();
  let orders = Map.empty<Nat, Order>();

  var productIdCounter = 4;
  var orderIdCounter = 1;

  var configuration : ?Stripe.StripeConfiguration = null;

  // Product Catalog Functions
  public shared ({ caller }) func addProduct(product : Product) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can add products");
    };
    let id = productIdCounter;
    products.add(
      id,
      {
        product with
        id;
      },
    );
    productIdCounter += 1;
    id;
  };

  public shared ({ caller }) func editProduct(product : Product) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can edit products");
    };
    if (not products.containsKey(product.id)) {
      Runtime.trap("Product not found");
    };
    products.add(product.id, product);
  };

  public shared ({ caller }) func deleteProduct(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can delete products");
    };
    if (not products.containsKey(productId)) {
      Runtime.trap("Product not found");
    };
    products.remove(productId);
  };

  public query ({ caller }) func getAllProducts() : async [Product] {
    products.values().toArray().sort();
  };

  public query ({ caller }) func getProductsByCategory(category : Text) : async [Product] {
    products.values().toArray().filter(
      func(p) { p.category == category }
    );
  };

  public query ({ caller }) func getProduct(productId : Nat) : async Product {
    switch (products.get(productId)) {
      case (null) { Runtime.trap("Product does not exist") };
      case (?product) { product };
    };
  };

  public query ({ caller }) func doesProductExist(productId : Nat) : async Bool {
    products.containsKey(productId);
  };

  // Cart Functions
  public shared ({ caller }) func addToCart(productId : Nat, quantity : Nat, size : Text, color : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage cart");
    };
    if (quantity == 0) {
      Runtime.trap("Quantity must be greater than 0");
    };

    let cartItem = {
      productId;
      quantity;
      size;
      color;
    };

    let currentItems = switch (cart.get(caller)) {
      case (null) { [] };
      case (?items) { items };
    };

    // Check for matching cart item and update quantity if found
    let updatedItems = currentItems.map(
      func(item) {
        if (item.productId == productId and item.size == size and item.color == color) {
          { item with quantity };
        } else {
          item;
        };
      }
    );

    // If matching item not found, add new item
    let existingItem = currentItems.filter(
      func(item) {
        item.productId == productId and item.size == size and item.color == color
      }
    );
    let finalCart = if (existingItem.size() == 0) {
      currentItems.concat([cartItem]);
    } else {
      updatedItems;
    };

    cart.add(caller, finalCart);
  };

  public shared ({ caller }) func removeFromCart(productId : Nat, size : Text, color : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage cart");
    };
    let currentItems = switch (cart.get(caller)) {
      case (null) { Runtime.trap("Cart is empty") };
      case (?items) { items };
    };

    let updatedCart = currentItems.filter(
      func(item) {
        not (item.productId == productId and item.size == size and item.color == color)
      }
    );

    cart.add(caller, updatedCart);
  };

  public query ({ caller }) func getCartItems() : async [CartItem] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view cart");
    };
    switch (cart.get(caller)) {
      case (null) { [] };
      case (?items) { items };
    };
  };

  public shared ({ caller }) func clearCart() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage cart");
    };
    cart.remove(caller);
  };

  // Wishlist Functions
  public shared ({ caller }) func saveProduct(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage wishlist");
    };
    let currentList = switch (wishlists.get(caller)) {
      case (null) { [] };
      case (?products) { products };
    };
    let updatedWishlist = currentList.concat([productId]);
    wishlists.add(caller, updatedWishlist);
  };

  public shared ({ caller }) func unsaveProduct(productId : Nat) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can manage wishlist");
    };
    let currentList = switch (wishlists.get(caller)) {
      case (null) { [] };
      case (?products) { products };
    };

    let updatedWishlist = currentList.filter(
      func(prodId) {
        prodId != productId;
      }
    );
    wishlists.add(caller, updatedWishlist);
  };

  public query ({ caller }) func getWishlist() : async [Nat] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view wishlist");
    };
    switch (wishlists.get(caller)) {
      case (null) { [] };
      case (?products) { products };
    };
  };

  // User Profile Functions (Required by frontend)
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    profiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    profiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    profiles.add(caller, profile);
  };

  // Legacy profile functions (for backward compatibility)
  public shared ({ caller }) func createProfile(displayName : Text, stylePrefs : [Text], sizePrefs : [Text]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create profiles");
    };
    if (profiles.containsKey(caller)) { Runtime.trap("This user is already registered.") };
    let newProfile : UserProfile = {
      displayName;
      stylePreferences = stylePrefs;
      sizePreferences = sizePrefs;
    };
    profiles.add(caller, newProfile);
  };

  public query ({ caller }) func getProfile(user : Principal) : async UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    switch (profiles.get(user)) {
      case (null) { Runtime.trap("User does not exist") };
      case (?profile) { profile };
    };
  };

  public shared ({ caller }) func updateProfile(displayName : Text, stylePrefs : [Text], sizePrefs : [Text]) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can update profiles");
    };
    switch (profiles.get(caller)) {
      case (null) { Runtime.trap("User does not exist") };
      case (?profile) {
        let updatedProfile : UserProfile = {
          displayName;
          stylePreferences = stylePrefs;
          sizePreferences = sizePrefs;
        };
        profiles.add(caller, updatedProfile);
      };
    };
  };

  // Order Functions
  public shared ({ caller }) func placeOrder(items : [OrderItem], totalAmount : Nat, paymentMethod : PaymentMethod) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can place orders");
    };
    if (items.size() == 0) {
      Runtime.trap("Order must contain at least one item");
    };
    let orderId = orderIdCounter;
    let order : Order = {
      id = orderId;
      userPrincipal = caller;
      items;
      totalAmount;
      paymentMethod;
      status = #pending;
      createdAt = Time.now();
    };
    orders.add(orderId, order);
    orderIdCounter += 1;
    orderId;
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Nat, status : OrderStatus) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update order status");
    };
    switch (orders.get(orderId)) {
      case (null) { Runtime.trap("Order not found") };
      case (?order) {
        let updatedOrder = { order with status };
        orders.add(orderId, updatedOrder);
      };
    };
  };

  public query ({ caller }) func getUserOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view orders");
    };
    let ordersList = List.empty<Order>();
    for ((_, order) in orders.entries()) {
      if (order.userPrincipal == caller) { ordersList.add(order) };
    };
    ordersList.toArray();
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all orders");
    };
    let ordersList = List.empty<Order>();
    for ((_, order) in orders.entries()) {
      ordersList.add(order);
    };
    ordersList.toArray();
  };

  // Stripe Integration
  public query func isStripeConfigured() : async Bool {
    configuration != null;
  };

  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    configuration := ?config;
  };

  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (configuration) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?value) { value };
    };
  };

  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };

  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  // Initialize with some sample products
  let initialProducts = [
    {
      id = 1;
      name = "Classic White Shirt";
      category = "Menswear";
      subcategory = "Shirts";
      price = 50_00;
      originalPrice = 70_00;
      images = ["https://images.unsplash.com/photo-1503342217505-b0a15ec3261c"];
      description = "A timeless classic white shirt for every occasion.";
      sizes = ["S", "M", "L"];
      colors = ["White"];
      rating = 4.5;
      reviewCount = 120;
      isNew = false;
      isTrending = true;
    },
    {
      id = 2;
      name = "Floral Summer Dress";
      category = "Womenswear";
      subcategory = "Dresses";
      price = 80_00;
      originalPrice = 100_00;
      images = ["https://images.unsplash.com/photo-1465146344425-f00d5f4e81b7"];
      description = "A beautiful floral summer dress that's perfect for any occasion.";
      sizes = ["XS", "S", "M", "L"];
      colors = ["Pink", "Blue"];
      rating = 4.8;
      reviewCount = 200;
      isNew = true;
      isTrending = true;
    },
  ];
  var initialized = false;
  public query func isInitialized() : async Bool {
    initialized;
  };

  public shared ({ caller }) func initializeCatalog() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can initialize catalog");
    };
    if (initialized) { Runtime.trap("Catalog already initialized") };
    let productArray = initialProducts.concat([{
      id = 3;
      name = "Slim Fit Jeans";
      category = "Menswear";
      subcategory = "Jeans";
      price = 60_00;
      originalPrice = 80_00;
      images = ["https://images.unsplash.com/photo-1424746219973-8fe3bd07d8e3"];
      description = "Comfortable and stylish slim fit jeans.";
      sizes = ["S", "M", "L", "XL"];
      colors = ["Blue", "Black"];
      rating = 4.7;
      reviewCount = 150;
      isNew = false;
      isTrending = true;
    },
    {
      id = 4;
      name = "Leather Handbag";
      category = "Accessories";
      subcategory = "Bags";
      price = 120_00;
      originalPrice = 150_00;
      images = ["https://images.unsplash.com/photo-1512436991641-6745cdb1723f"];
      description = "Elegant leather handbag for all occasions.";
      sizes = ["Standard"];
      colors = ["Brown", "Black"];
      rating = 4.9;
      reviewCount = 80;
      isNew = true;
      isTrending = false;
    },
    {
      id = 5;
      name = "Running Shoes";
      category = "Footwear";
      subcategory = "Shoes";
      price = 90_00;
      originalPrice = 110_00;
      images = ["https://images.unsplash.com/photo-1454023492550-5696f8ff10e1"];
      description = "High-performance running shoes for everyday use.";
      sizes = ["7", "8", "9", "10"];
      colors = ["Red", "Blue", "Black"];
      rating = 4.6;
      reviewCount = 170;
      isNew = false;
      isTrending = true;
    },
    {
      id = 6;
      name = "Denim Jacket";
      category = "Menswear";
      subcategory = "Jackets";
      price = 70_00;
      originalPrice = 90_00;
      images = ["https://images.unsplash.com/photo-1469398715555-76331e2da871"];
      description = "Classic denim jacket for a stylish look.";
      sizes = ["S", "M", "L", "XL"];
      colors = ["Blue", "Black"];
      rating = 4.7;
      reviewCount = 140;
      isNew = false;
      isTrending = true;
    }]);
    productIdCounter := productArray.size();
    for (product in productArray.values()) {
      products.add(product.id, product);
    };
    initialized := true;
  };
};
