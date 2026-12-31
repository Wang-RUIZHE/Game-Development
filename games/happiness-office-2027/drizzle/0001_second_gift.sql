ALTER TABLE gift_claims ADD COLUMN second_gift_id TEXT;
--> statement-breakpoint
ALTER TABLE gift_claims ADD COLUMN second_claim_code TEXT;
--> statement-breakpoint
ALTER TABLE gift_claims ADD COLUMN second_drawn_at TEXT;
--> statement-breakpoint
CREATE UNIQUE INDEX gift_claims_second_code_unique ON gift_claims (second_claim_code);
