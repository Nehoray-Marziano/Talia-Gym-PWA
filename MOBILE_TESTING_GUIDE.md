# 📱 Mobile Testing Guide

## Problem: OAuth Redirect Not Working on Mobile

When testing on your phone, Google OAuth redirects to `localhost:3000`, which doesn't work because `localhost` refers to the phone itself, not your computer.

## Solution: Use Your Computer's Local IP Address

### Your Current Setup:

- **Computer IP**: `192.168.31.63` (on Wi-Fi)
- **App URL**: `http://192.168.31.63:3000`

---

## ✅ Setup Steps (One-Time)

### 1. Update Supabase Redirect URLs

1. Go to: [Supabase Dashboard → Auth → URL Configuration](https://supabase.com/dashboard/project/msefwnfyibmbwdpqlaqk/auth/url-configuration)

2. **Add this URL to "Redirect URLs"**:

   ```
   http://192.168.31.63:3000/auth/callback
   ```

3. **Keep both URLs** (for computer + phone):

   ```
   http://localhost:3000/auth/callback
   http://192.168.31.63:3000/auth/callback
   ```

4. **Optional: Update "Site URL"** to:

   ```
   http://192.168.31.63:3000
   ```

5. Click **Save**

### 2. Environment Already Updated ✅

Your `.env.local` is already set to:

```bash
NEXT_PUBLIC_APP_URL=http://192.168.31.63:3000
```

### 3. Dev Server Running ✅

Your dev server is already running and accessible at:

- **Computer**: http://localhost:3000
- **Phone**: http://192.168.31.63:3000

---

## 📱 Testing on Your Phone

### Method 1: Type the IP Address

1. Open Safari/Chrome on your phone
2. Go to: `http://192.168.31.63:3000`
3. Sign in with Google
4. OAuth should now work! ✅

### Method 2: QR Code (Easier)

You can generate a QR code for `http://192.168.31.63:3000` and scan it with your phone.

---

## ⚠️ Important Notes

### Your IP Might Change!

If you restart your router or reconnect to Wi-Fi, your IP might change to something else (like `192.168.31.64`).

**If OAuth stops working:**

1. Run `ipconfig` to get your new IP
2. Update `.env.local` with new IP
3. Add new IP to Supabase redirect URLs
4. Restart dev server

### Both Devices Must Be on Same Wi-Fi

- Your computer: Wi-Fi ✅
- Your phone: Same Wi-Fi ✅

### Firewall Issues?

If your phone can't reach the app at all, check Windows Firewall:

```powershell
# Allow Node.js through firewall (run as administrator)
New-NetFirewallRule -DisplayName "Node.js Dev Server" -Direction Inbound -Program "C:\Program Files\nodejs\node.exe" -Action Allow
```

---

## 🔍 Troubleshooting

### Phone can't connect to app at all

**Problem**: Can't load `http://192.168.31.63:3000`  
**Solution**:

- Verify both devices on same Wi-Fi
- Try ping from computer: `ping 192.168.31.63`
- Check Windows Firewall settings

### OAuth redirect fails

**Problem**: "Site can't be reached" after Google login  
**Solution**:

- Verify redirect URL added to Supabase
- Check `.env.local` has correct IP
- Restart dev server after changes

### Works on computer, not phone

**Problem**: localhost works, IP doesn't  
**Solution**:

- This is normal! Just use the IP address on your phone
- Add both URLs to Supabase redirect list

---

## ✅ Quick Checklist

Before testing on phone:

- [ ] Computer IP: `192.168.31.63` (check with `ipconfig`)
- [ ] Supabase has redirect URL: `http://192.168.31.63:3000/auth/callback`
- [ ] `.env.local` has: `NEXT_PUBLIC_APP_URL=http://192.168.31.63:3000`
- [ ] Dev server running
- [ ] Phone on same Wi-Fi
- [ ] Phone can open: `http://192.168.31.63:3000`
- [ ] OAuth redirect works ✅

---

## 🚀 Production Deployment

When you deploy to production (Vercel/Netlify), use your real domain:

```
https://yourgym.com/auth/callback
```

No IP address configuration needed in production!
