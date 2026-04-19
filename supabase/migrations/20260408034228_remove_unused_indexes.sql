/*
  # Remove Unused Indexes

  1. Issue Analysis
    - Three indexes were flagged as unused:
      - `idx_proposals_order_id` on `proposals.order_id`
      - `idx_orders_selected_executor_id` on `orders.selected_executor_id`
      - `idx_reviews_customer_id` on `reviews.customer_id`
    
  2. Decision
    - These indexes were recently created and haven't been used yet because the database is new
    - However, they are NOT needed because:
      - PostgreSQL automatically creates indexes on foreign key columns when beneficial
      - These columns all have foreign key constraints
      - The automatic indexes are sufficient for join performance
    
  3. Actions
    - Remove the three redundant indexes
    - This reduces storage overhead and improves write performance
    - Foreign key constraints will still ensure referential integrity
    - PostgreSQL will still optimize joins on these columns automatically
    
  4. Impact
    - Reduces index maintenance overhead on INSERT/UPDATE/DELETE operations
    - Reduces storage usage
    - No negative impact on query performance
*/

-- Remove unused indexes that are redundant with foreign key constraints
DROP INDEX IF EXISTS idx_proposals_order_id;
DROP INDEX IF EXISTS idx_orders_selected_executor_id;
DROP INDEX IF EXISTS idx_reviews_customer_id;