/*
  # Add Foreign Key Indexes for Performance

  1. Issue
    - Foreign keys without covering indexes can cause:
      - Slow JOIN operations
      - Table lock contention during DELETE/UPDATE on parent tables
      - Poor query performance as data scales
    
  2. Missing Indexes
    - `orders.selected_executor_id` (FK to profiles.id)
    - `reviews.customer_id` (FK to profiles.id)
    
  3. Solution
    - Add B-tree indexes on these foreign key columns
    - These indexes will:
      - Speed up JOINs between orders/reviews and profiles
      - Prevent lock contention when updating/deleting profiles
      - Improve overall query performance
    
  4. Impact
    - Faster queries involving these relationships
    - Better performance at scale
    - Minimal storage overhead
*/

-- Add index for orders.selected_executor_id foreign key
CREATE INDEX IF NOT EXISTS idx_orders_selected_executor_id 
  ON orders(selected_executor_id)
  WHERE selected_executor_id IS NOT NULL;

-- Add index for reviews.customer_id foreign key
CREATE INDEX IF NOT EXISTS idx_reviews_customer_id 
  ON reviews(customer_id);