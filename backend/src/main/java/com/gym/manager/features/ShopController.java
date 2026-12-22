package com.gym.manager.features;

import com.gym.manager.models.ShopOrder;
import com.gym.manager.models.ShopProduct;
import com.gym.manager.repositories.ShopOrderRepository;
import com.gym.manager.repositories.ShopProductRepository;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.*;

/** Public shop with cash-on-delivery orders. Prices always come from the database, never from the browser. */
@RestController
@RequestMapping("/api/shop")
public class ShopController {

    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final Set<String> STATUSES = Set.of("Placed", "Packed", "Shipped", "Delivered", "Cancelled");
    private static final int MAX_QUANTITY = 10;

    private final SecureRandom random = new SecureRandom();
    private final ShopProductRepository products;
    private final ShopOrderRepository orders;
    private final MongoTemplate mongo;

    public ShopController(ShopProductRepository products, ShopOrderRepository orders, MongoTemplate mongo) {
        this.products = products;
        this.orders = orders;
        this.mongo = mongo;
    }

    public record CartLine(String productId, int quantity) {}
    public record OrderRequest(String name, String phone, String address, List<CartLine> items) {}
    public record TrackRequest(String code, String phone) {}

    @GetMapping("/products")
    public List<ShopProduct> listProducts() {
        return products.findAll();
    }

    @PostMapping("/orders")
    public ResponseEntity<?> placeOrder(@RequestBody OrderRequest request) {
        String name = clean(request.name(), 80), phone = clean(request.phone(), 25), address = clean(request.address(), 300);
        if (name.length() < 2 || digits(phone).length() < 7 || address.length() < 8) {
            return error("Please enter your name, a valid phone number and your full address.");
        }
        if (request.items() == null || request.items().isEmpty()) return error("Your cart is empty.");

        Map<String, Integer> quantities = new LinkedHashMap<>();
        for (CartLine line : request.items()) {
            if (line == null || line.productId() == null || line.quantity() < 1 || line.quantity() > MAX_QUANTITY) {
                return error("Quantity must be between 1 and " + MAX_QUANTITY + ".");
            }
            quantities.merge(line.productId(), line.quantity(), Integer::sum);
        }

        List<ShopOrder.Line> lines = new ArrayList<>();
        for (var entry : quantities.entrySet()) {
            ShopProduct product = products.findById(entry.getKey()).orElse(null);
            // Takes stock only if enough is left, so two buyers cannot both get the last item
            if (product == null || entry.getValue() > MAX_QUANTITY || !changeStock(product.id(), -entry.getValue())) {
                lines.forEach(l -> changeStock(l.productId(), l.quantity()));
                return error(product == null ? "A product in your cart is no longer available."
                        : "Not enough stock for " + product.name() + ".");
            }
            lines.add(new ShopOrder.Line(product.id(), product.name(), product.price(), entry.getValue()));
        }

        double total = Math.round(lines.stream().mapToDouble(l -> l.price() * l.quantity()).sum() * 100) / 100.0;
        return ResponseEntity.ok(publicView(orders.save(
                new ShopOrder(null, newCode(), name, phone, address, lines, total, "Placed", LocalDateTime.now()))));
    }

    /** Needs both the order code and the phone number, so a guessed code reveals nothing. */
    @PostMapping("/orders/track")
    public ResponseEntity<?> track(@RequestBody TrackRequest request) {
        return orders.findByCode(clean(request.code(), 20).toUpperCase())
                .filter(o -> digits(o.phone()).equals(digits(clean(request.phone(), 25))))
                .<ResponseEntity<?>>map(o -> ResponseEntity.ok(publicView(o)))
                .orElseGet(() -> error("No order matches this code and phone number."));
    }

    @GetMapping("/orders")
    @PreAuthorize("hasRole('ADMIN')")
    public List<ShopOrder> listOrders() {
        return orders.findAllByOrderByCreatedAtDesc();
    }

    @PatchMapping("/orders/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> updateStatus(@PathVariable String id, @RequestBody Map<String, String> body) {
        String status = body.get("status");
        ShopOrder order = orders.findById(id).orElse(null);
        if (order == null || status == null || !STATUSES.contains(status)) return error("Unknown order or status.");
        if (Set.of("Cancelled", "Delivered").contains(order.status())) {
            return error("This order is already " + order.status().toLowerCase() + ".");
        }
        if ("Cancelled".equals(status)) order.items().forEach(l -> changeStock(l.productId(), l.quantity()));
        return ResponseEntity.ok(orders.save(order.withStatus(status)));
    }

    private boolean changeStock(String productId, int change) {
        Criteria criteria = Criteria.where("_id").is(productId);
        if (change < 0) criteria = criteria.and("stock").gte(-change);
        return mongo.updateFirst(new Query(criteria), new Update().inc("stock", change), ShopProduct.class).getModifiedCount() == 1;
    }

    private Map<String, Object> publicView(ShopOrder o) {
        return Map.of("code", o.code(), "items", o.items(), "total", o.total(), "status", o.status(),
                "createdAt", o.createdAt().toString(), "firstName", o.name().split(" ")[0]);
    }

    private String newCode() {
        StringBuilder code = new StringBuilder("APX-");
        for (int i = 0; i < 6; i++) code.append(CODE_CHARS.charAt(random.nextInt(CODE_CHARS.length())));
        return code.toString();
    }

    static String clean(String value, int max) {
        String s = value == null ? "" : value.trim();
        return s.length() > max ? s.substring(0, max) : s;
    }

    private static String digits(String s) {
        return s.replaceAll("\\D", "");
    }

    private static ResponseEntity<Map<String, String>> error(String message) {
        return ResponseEntity.badRequest().body(Map.of("error", message));
    }
}
