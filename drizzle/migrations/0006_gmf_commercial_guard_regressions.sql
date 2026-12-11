DO $$ DECLARE definition text; BEGIN SELECT pg_get_functiondef('public.gmf_review_registration(uuid,uuid,text,text,text[])'::regprocedure) INTO definition; definition:=replace(definition,'r.category=''professional'' AND r.payment_status','r.category IN(''professional'',''association'') AND r.payment_status'); definition:=replace(definition,'WHEN category=''professional'' THEN payment_status','WHEN category IN(''professional'',''association'') THEN payment_status'); EXECUTE definition; END $$;
DO $$ DECLARE category_name text; blocked boolean; reg_id uuid; BEGIN
 IF EXISTS(SELECT 1 FROM public.gmf_activation WHERE registration_enabled OR complimentary_enabled OR payments_enabled OR ticketing_enabled OR delegate_accounts_enabled OR business_connect_enabled OR emails_enabled OR NOT test_mode) THEN RAISE EXCEPTION 'Launch switches must remain inactive'; END IF;
 FOREACH category_name IN ARRAY ARRAY['professional','student','research','association'] LOOP
  blocked:=false;
  BEGIN INSERT INTO public.gmf_registrations(email,name,organization,category,consent) VALUES('database-qa-'||category_name||'@example.com','Rollback Test','Rollback Institution',category_name,true);
  EXCEPTION WHEN OTHERS THEN IF SQLERRM='Registration Opening Soon' THEN blocked:=true; ELSE RAISE; END IF; END;
  IF NOT blocked THEN RAISE EXCEPTION 'Inactive category unexpectedly accepted: %',category_name; END IF;
 END LOOP;
 blocked:=false;
 BEGIN
  INSERT INTO public.gmf_registrations(email,name,organization,category,consent) VALUES('capacity-rollback-qa@example.com','Rollback Test','Rollback Institution','guest',true) RETURNING id INTO reg_id;
  UPDATE public.gmf_inventory SET confirmed_count=1000 WHERE id=true;
  UPDATE public.gmf_registrations SET status='confirmed',reviewed_by=gen_random_uuid(),ticket_ref='GMF-IN-0123456789ABCDEF' WHERE id=reg_id;
 EXCEPTION WHEN OTHERS THEN IF SQLERRM='Participant capacity reached; use the waiting list' THEN blocked:=true; ELSE RAISE; END IF; END;
 IF NOT blocked THEN RAISE EXCEPTION 'Capacity guard failed'; END IF;
 blocked:=false;
 BEGIN INSERT INTO public.gmf_sponsorship_slots(slot) VALUES(3); EXCEPTION WHEN check_violation THEN blocked:=true; END;
 IF NOT blocked THEN RAISE EXCEPTION 'Third sponsorship was accepted'; END IF;
 IF EXISTS(SELECT 1 FROM public.gmf_registrations WHERE email LIKE '%rollback-qa@example.com' OR email LIKE 'database-qa-%@example.com') THEN RAISE EXCEPTION 'Test records were not rolled back'; END IF;
 IF (SELECT sponsorship_remaining FROM public.gmf_inventory WHERE id=true)<>2 THEN RAISE EXCEPTION 'Sponsorship inventory changed during tests'; END IF;
END $$;