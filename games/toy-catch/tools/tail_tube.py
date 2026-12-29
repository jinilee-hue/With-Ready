"""Toy Catch — a friend's tail modelled to its turnaround drawings, inside make_3d.py's hull_carve voxel grid.

The plush iguana (user 2026-12-14: "이구아나 꼬리 괜찮아?" -> "정말 세밀하게 동일하게 만들어줘"): TripoSG guessed a
short tail that sagged to the floor, and the hull cut can only take away, never add. So the tail is rebuilt here:

  1. the centreline and thickness: height (centre, half-height) per depth z read straight off the two side drawings'
     tail outline under the spikes (averaged) — from the side it IS the drawing; the sideways path fitted so that from
     the front the tail past the leg is the game picture's and stays inside its outline (the back drawing, which draws
     the tail lower, only steers it a little). Front and sides together put the tail out to the side at ~60 deg;
  2. the old tail cleared inside the drawn tail's band, across the old tail's own width only, from where the tail
     leaves the body — and in front of that gradually, beyond a growing distance from the new tube (cut flat, the old
     fatter root met the new tube in a step: a ring); then a round tube swept along the centreline (sections across
     its heading, not across z: a diagonal tail cut in z slices came out flat as a stick from above);
  3. the spikes: the orange spikes of one side drawing, soft pillows about as thick as the back drawing's, across the
     ridge, their bases sunk into the tube (a pillow thins to nothing at its edge: else a pinched neck);
  4. the joint blurred and cut again in a soft box round the root (slivers of the old root go, small hollows fill).

repaint() then paints the new tail's texels from one side drawing (see there) and picture_off() keeps the game picture
off the tail (user, after the first pass: "꼬리가 여전히 너무 이어지지 않고 이질적"). Zones and the back outline are
in the turnaround PNGs' own pixels (design/turnaround/<kind>/<view>.png), picked on a grid by eye. make_3d.py calls
apply() inside hull_carve and repaint() after the bake for kinds in its TAIL_TUBE.
"""
import os
import warnings

import numpy as np
from PIL import Image

TAIL = {
    'iguana': dict(
        # the tail's zone in each side drawing: behind (and under) the line where it leaves the body, below the last
        # spike of the back
        side=dict(png='left', zone=[(600, 782), (962, 782), (962, 1180), (500, 1180), (500, 1005)]),
        side2=dict(png='right', zone=[(345, 782), (0, 782), (0, 1180), (430, 1180), (430, 1000)]),
        # the whole tail seen from behind (it is in front of the body there): its base a round lobe on the lower back,
        # then down and out to the tip on the viewer's left; spikes not included
        back=dict(png='back', poly=[(170, 975), (190, 962), (240, 960), (300, 962), (340, 957), (375, 945), (383, 900),
                                    (392, 855), (420, 826), (490, 810), (565, 825), (605, 860), (615, 920), (605, 955),
                                    (580, 990), (550, 1020), (490, 1050), (420, 1065), (350, 1070), (290, 1060),
                                    (230, 1040), (190, 1020), (172, 998)]),
        spikes='side',          # (the two side drawings place their spikes a little differently: one of them)
        root=0.11,              # (how far, x height, the tube runs on into the body past where the drawing shows it)
        root_rise=0.4,          # (its underside rises by this share of its height on the way in)
        keep=0.0,               # (the old shape is cleared from this far, units, behind where the tail leaves the body)
        grade=(0.08, 0.06),     # (in front of where the tail leaves the body, over this depth, the old root is cleared
                                #  beyond this growing distance from the new tube)
        join=3.5,               # (the joint smoothed with a blur of this many voxels: what's left of the old tail's root
                                #  — a lip of the rump, slivers of its spikes — melts into the new root)
        spike_k=1.2,            # (spike half-thickness = this x its inscribed radius in the side drawing: as plump as
                                #  the back drawing's)
        spike_w=41,             # (side-drawing px: about one spike's width — its inscribed radius is looked up this far)
        back_w=0.3,            # (weight of the back drawing's outline in the sideways fit)
        sink=10,                # (spike base sunk this many side-drawing px into the tube)
        level_len=0.18,         # (units along the tail: the root's colour step is levelled out over this far)
    ),
}

STATE = {}
TURN_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'design', 'turnaround')
VIEW_DIR = {'side': ((1, 0, 0), (0, 0, -1)), 'side2': ((-1, 0, 0), (0, 0, 1)), 'back': ((0, 0, -1), (-1, 0, 0))}


def png_offset(kind, png):
    """turnaround PNG px -> make_3d.turn_views' cropped view px (it crops the figure's box with 2 px round it)"""
    from scipy import ndimage as ndi
    al = np.asarray(Image.open(os.path.join(TURN_DIR, kind, f'{png}.png')).convert('RGBA'))[..., 3] > 127
    lab, n = ndi.label(al)
    if n > 1:
        al = lab == 1 + int(np.argmax(ndi.sum(al, lab, range(1, n + 1))))
    ys, xs = np.nonzero(al)
    return np.array([max(0, xs.min() - 2), max(0, ys.min() - 2)], np.float64)


def poly_mask(pts, shape):
    from skimage.draw import polygon
    m = np.zeros(shape, bool)
    p = np.asarray(pts, np.float64)
    rr, cc = polygon(p[:, 1], p[:, 0], shape)
    m[rr, cc] = True
    return m


class View:
    """a drawing laid on the mesh like make_3d.hull_carve does (its own outline in that direction, best overlap)"""

    def __init__(self, M, v, f, views, k, kind, name, png, margin=80):
        d, r = VIEW_DIR[name]
        self.name, self.r = name, np.asarray(r, np.float64)
        self.rgb, self.m = views[name][0], views[name][1]
        self.pl = M.Plane.around(v, d, r, margin=margin)       # (80: hull_carve's planes; 60: make_views')
        S = self.pl.mask(v, f)
        q, self.ox, self.oy, self.sx, self.sy = M.place(self.m, k, S)
        self.off = png_offset(kind, png)
        self.PX = M.PX

    def to_view(self, a, y):
        """3D (along r, height) -> view px (col, row: pixel centres at integers)"""
        pc = (a - self.pl.a0) / self.PX
        pr = (self.pl.b1 - y) / self.PX
        return (pc - self.ox) / self.sx - 0.5, (pr - self.oy) / self.sy - 0.5

    def to_3d(self, col, row):
        pc = self.ox + (np.asarray(col, np.float64) + 0.5) * self.sx
        pr = self.oy + (np.asarray(row, np.float64) + 0.5) * self.sy
        return self.pl.a0 + pc * self.PX, self.pl.b1 - pr * self.PX

    def a_of(self, x, z):
        return x * self.r[0] + z * self.r[2]

    def mask_png(self, pts):
        return poly_mask(np.asarray(pts, np.float64) - self.off, self.m.shape)


def orange(rgb):
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    return (g < 0.8 * r) & (b < 0.47 * r) & (r > 0.45)


def side_tail(V, zone):
    """the drawn tail in a side view: tube (no spikes) and spikes, view px"""
    from scipy import ndimage as ndi
    Z = V.mask_png(zone)
    T = V.m & Z
    sp = ndi.binary_opening(T & orange(V.rgb), iterations=2)
    sp = ndi.binary_closing(sp, iterations=2) & T
    tube = ndi.binary_fill_holes(ndi.binary_opening(T & ~sp, iterations=2))
    lab, n = ndi.label(tube)
    if n > 1:
        tube = lab == 1 + int(np.argmax(ndi.sum(tube, lab, range(1, n + 1))))
    return Z, tube, sp


def profile(V, tube, zs):
    """per depth z: (y_top, y_bot) of the drawn tube's column there, nan where the column is empty"""
    a = V.a_of(0.0, zs)
    col, _ = V.to_view(a, np.zeros_like(a))
    out = np.full((len(zs), 2), np.nan)
    for i, c in enumerate(np.round(col).astype(int)):
        if 0 <= c < tube.shape[1]:
            rows = np.nonzero(tube[:, c])[0]
            if len(rows):
                _, yt = V.to_3d(c, rows.min() - 0.5)
                _, yb = V.to_3d(c, rows.max() + 0.5)
                out[i] = (yt, yb)
    return out


def frames(C):
    """along a centreline (N x 3): unit tangent, the horizontal sideways axis across it, the one across both (~up)"""
    T = np.gradient(C, axis=0)
    T /= np.maximum(np.linalg.norm(T, axis=1, keepdims=True), 1e-9)
    L = np.stack([-T[:, 2], np.zeros(len(T)), T[:, 0]], 1)            # (T x up)
    L /= np.maximum(np.linalg.norm(L, axis=1, keepdims=True), 1e-9)
    U = np.cross(L, T)
    return T, L, U


def footprint(C, rl, rv, fp, PX, shape):
    """the swept tube seen from the front (front plane grid): each section's ellipse (axes rl along L, rv along U) by
    its extent across x and y"""
    T, L, U = frames(C)
    ex = np.sqrt((rl * L[:, 0]) ** 2 + (rv * U[:, 0]) ** 2) / PX
    ey = np.sqrt((rl * L[:, 1]) ** 2 + (rv * U[:, 1]) ** 2) / PX
    p = fp.pix(np.stack([C[:, 0], C[:, 1], np.zeros(len(C))], 1))
    P = np.zeros(shape, bool)
    for (cxp, cyp), r1, r2 in zip(p, ex, ey):
        if r1 <= 0.3 or r2 <= 0.3:
            continue
        x0, x1 = int(max(0, np.floor(cxp - r1))), int(min(shape[1], np.ceil(cxp + r1) + 1))
        y0, y1 = int(max(0, np.floor(cyp - r2))), int(min(shape[0], np.ceil(cyp + r2) + 1))
        if x0 >= x1 or y0 >= y1:
            continue
        gx = (np.arange(x0, x1) + 0.5 - cxp) / r1
        gy = (np.arange(y0, y1) + 0.5 - cyp) / r2
        P[y0:y1, x0:x1] |= gy[:, None] ** 2 + gx[None] ** 2 <= 1
    return P


def sweep(C, rl, rv, cx, cy, cz, n=2400):
    """voxels inside the swept tube: each one judged in the frame of the nearest centreline point (round caps at the
    two ends)"""
    from scipy.spatial import cKDTree
    s = np.linspace(0, 1, len(C))
    si = np.linspace(0, 1, n)
    C2 = np.stack([np.interp(si, s, C[:, j]) for j in range(3)], 1)
    rl2, rv2 = np.interp(si, s, rl), np.interp(si, s, rv)
    T, L, U = frames(C2)
    R = max(rl2.max(), rv2.max())
    lo, hi = C2.min(0) - R, C2.max(0) + R
    ix = np.nonzero((cx >= lo[0]) & (cx <= hi[0]))[0]
    iy = np.nonzero((cy >= lo[1]) & (cy <= hi[1]))[0]
    iz = np.nonzero((cz >= lo[2]) & (cz <= hi[2]))[0]
    out = np.zeros((len(cx), len(cy), len(cz)), bool)
    if not (len(ix) and len(iy) and len(iz)):
        return out
    tree = cKDTree(C2)
    X, Y = np.meshgrid(cx[ix], cy[iy], indexing='ij')
    for k_ in iz:
        P = np.stack([X.ravel(), Y.ravel(), np.full(X.size, cz[k_])], 1)
        dd, j = tree.query(P, distance_upper_bound=R * 1.05)
        ok = np.isfinite(dd)
        jj = np.minimum(j, n - 1)
        d = P - C2[jj]
        u = (d * L[jj]).sum(1) / np.maximum(rl2[jj], 1e-6)
        w = (d * U[jj]).sum(1) / np.maximum(rv2[jj], 1e-6)
        a_ = (d * T[jj]).sum(1)
        end = ((jj == n - 1) & (a_ > 0)) | ((jj == 0) & (a_ < 0))
        q = u * u + w * w + np.where(end, (a_ / np.maximum(np.minimum(rl2[jj], rv2[jj]), 1e-6)) ** 2, 0)
        out[np.ix_(ix, iy, [k_])] = (ok & (q <= 1)).reshape(len(ix), len(iy), 1)
    return out


def apply(M, O, cx, cy, cz, v, f, views, k, fp, A, kind, h, dbg=None):
    """O (voxels, x y z) with the tail rebuilt to the drawings; returns the new O"""
    import json
    from scipy import ndimage as ndi
    from scipy.interpolate import PchipInterpolator
    from scipy.optimize import minimize
    cfg = TAIL[kind]
    PX = M.PX
    Vs = {nm: View(M, v, f, views, k, kind, nm, cfg[nm]['png']) for nm in ('side', 'side2', 'back')}

    # 1. the drawn tail in both side views; its height profile along z (the two drawings averaged)
    tails = {nm: side_tail(Vs[nm], cfg[nm]['zone']) for nm in ('side', 'side2')}
    zs = np.linspace(cz.min(), cz.max(), 600)
    prof = {nm: profile(Vs[nm], tails[nm][1], zs) for nm in tails}
    full = {}                                           # (where each drawing's columns are whole: behind the zone's
    for nm in tails:                                    # top corner, where the tail leaves the body)
        V = Vs[nm]
        c0 = np.asarray(cfg[nm]['zone'][0], np.float64) - V.off
        a0, _ = V.to_3d(c0[0], c0[1])
        full[nm] = a0 * V.r[2]                         # (a = z * r_z)
    z_full = min(full.values())                         # (the tail runs toward -z)
    both = np.stack([prof['side'], prof['side2']])
    with warnings.catch_warnings():
        warnings.simplefilter('ignore', RuntimeWarning)   # (columns neither drawing has: nan, dropped below)
        yt = np.nanmean(both[:, :, 0], 0)
        yb = np.nanmean(both[:, :, 1], 0)
    ok = np.isfinite(yt) & np.isfinite(yb) & (zs <= z_full) & (yt - yb > 2 * PX)
    z_tip = zs[np.nonzero(ok)[0]].min()
    sel = (zs >= z_tip) & (zs <= z_full)
    ztail, ytt, ybb = zs[sel], yt[sel], yb[sel]
    good = np.isfinite(ytt) & np.isfinite(ybb)
    ytt = np.interp(ztail, ztail[good], ytt[good]); ybb = np.interp(ztail, ztail[good], ybb[good])
    ytt = ndi.gaussian_filter1d(ytt, 1.5, mode='nearest'); ybb = ndi.gaussian_filter1d(ybb, 1.5, mode='nearest')
    z_in = z_full + cfg['root'] * h                     # (the root runs on into the body, as thick as where the
    dz = ztail[1] - ztail[0]                            # drawing first shows the tail whole)
    nroot = max(4, int((z_in - z_full) / dz))
    zr = np.linspace(z_in, z_full, nroot, endpoint=False)
    sr = (zr - z_full) / (z_in - z_full)               # (1 deep in the body -> 0 where the drawing shows it whole)
    Z = np.concatenate([zr, ztail[::-1]])               # (root -> tip, z falling)
    YT = np.concatenate([np.full(nroot, ytt[-1]), ytt[::-1]])
    # (inside the body its underside rises: no lump poking out under the rump between the legs)
    YB = np.concatenate([ybb[-1] + cfg['root_rise'] * (ytt[-1] - ybb[-1]) * sr, ybb[::-1]])
    YC, B = (YT + YB) / 2, (YT - YB) / 2
    t = (z_in - Z) / (z_in - Z.min())                   # 0 at the root, 1 at the tip
    print(f'  tail tube: {len(Z)} sections, z {z_in:.3f} -> {Z.min():.3f} (whole from {z_full:.3f}), '
          f'half-height root {B[0]:.3f} tip {B[-3:].mean():.3f}')

    # 2. the sideways path and width: the front picture's tail past the leg, inside the picture's outline; the back
    #    drawing's outline (weak)
    VB = Vs['back']
    bpoly = np.asarray(cfg['back']['poly'], np.float64) - VB.off
    ab, yb_ = VB.to_3d(bpoly[:, 0], bpoly[:, 1])
    bp3 = np.stack([ab * VB.r[0], yb_, np.zeros_like(ab)], 1)      # (back: a = -x)
    shape = (fp.H, fp.W)
    Bt = poly_mask(fp.pix(bp3) - 0.5, shape)
    base = os.path.dirname(TURN_DIR)
    lab = np.asarray(Image.open(os.path.join(base, 'parts', f'{kind}.png')))
    pj = json.load(open(os.path.join(base, 'parts', 'parts.json')))[kind]
    tid = [p['id'] for p in pj['parts'] if p['name'] == 'tail'][0]
    m = fp.margin
    Ft = np.zeros(shape, bool)
    Ft[m:m + lab.shape[0], m:m + lab.shape[1]] = lab == tid
    Ft &= A
    pa = np.asarray(Image.open(os.path.join(os.path.dirname(base), 'assets', 'img', 'friends', f'{kind}.webp'))
                    .convert('RGB')).astype(np.float32) / 255
    rgbF = np.zeros(shape + (3,), np.float32)
    rgbF[m:m + pa.shape[0], m:m + pa.shape[1]] = pa
    Ftube = Ft & ~ndi.binary_dilation(orange(rgbF), iterations=2)    # (the picture's tail without its spikes)
    knots = np.array([0.0, 0.35, 0.7, 1.0])

    def curves(p):
        xc = PchipInterpolator(knots, p[:4])(t)
        return np.stack([xc, YC, Z], 1), np.exp(PchipInterpolator(knots, p[4:8])(t)) * B

    def loss(p):
        C, rl = curves(p)
        P = footprint(C, rl, B, fp, PX, shape)
        e = cfg['back_w'] * (P ^ Bt).sum() + 4 * (P & ~A).sum() + 4 * (Ftube & ~P).sum()
        return e + np.abs(np.diff(p[4:8])).sum() * 200 + np.abs(p[4:8]).sum() * 300     # (round: width ~ height)

    ys_, xs_ = np.nonzero(Ftube)
    xtip = (xs_.max() + 0.5 - fp.pix(np.zeros((1, 3)))[0, 0]) * PX if len(xs_) else 0.1
    p0 = np.array([0.0, xtip * 0.3, xtip * 0.75, xtip, 0, 0, 0, 0], np.float64)
    best = None
    for tries in (p0, p0 * np.array([1, 1.4, 1.1, 1.0, 1, 1, 1, 1])):
        r_ = minimize(loss, tries, method='Powell', options=dict(maxiter=4000, xtol=1e-4, ftol=1e-4))
        if best is None or r_.fun < best.fun:
            best = r_
    C, rl = curves(best.x)
    P = footprint(C, rl, B, fp, PX, shape)
    T_, L_, U_ = frames(C)
    ang = np.degrees(np.arctan2(T_[:, 0], -T_[:, 2]))
    print(f'  tail tube: sideways {C[0, 0]:.3f} -> {C[-1, 0]:.3f} (heading up to {ang.max():.0f} deg off straight back), '
          f'width/height {np.exp(best.x[4:8]).round(2).tolist()}, back iou {M.iou(P, Bt):.3f}, past the picture '
          f'{int((P & ~A).sum())} px, picture tail missed {int((Ftube & ~P).sum())} of {int(Ftube.sum())} px')

    # 3. voxels: the old tail cleared inside the drawn tail's band (side views: tube and spikes, a little grown — above
    #    it the rump stays, below it the hull cut takes the old sag), then the swept tube and the spikes
    nx, ny, nz = O.shape
    Zg, Yg = np.meshgrid(cz, cy, indexing='xy')         # (ny, nz)

    def lookup(V, img):
        col, row = V.to_view(V.a_of(0.0, Zg), Yg)
        ci, ri = np.round(col).astype(int), np.round(row).astype(int)
        inside = (ci >= 0) & (ci < img.shape[1]) & (ri >= 0) & (ri < img.shape[0])
        out = np.zeros(Zg.shape, img.dtype)
        out[inside] = img[ri[inside], ci[inside]]
        return out

    clear = np.zeros((ny, nz), bool)
    for nm in ('side', 'side2'):
        Zm, tb, sp = tails[nm]
        clear |= lookup(Vs[nm], Zm & ndi.binary_dilation(tb | sp, iterations=4))
    clear &= Zg < z_full - cfg['keep']                  # (the rump round where the tail leaves it stays: cut there, a lip
                                                        #  of it stuck out over the new root — a thin orange line)
    # only across the old tail's own width (all the way across, the rump's back was cut flat: a ledge, a line)
    far = clear & (Zg < z_full - 0.04)
    xs_old = np.nonzero((O & far[None]).any((1, 2)))[0]
    if len(xs_old):
        x0, x1 = np.percentile(cx[xs_old], [1, 99])
        xwin = (cx >= x0 - 0.02) & (cx <= x1 + 0.02)
    else:
        x0, x1 = C[:, 0].min(), C[:, 0].max()
        xwin = np.zeros(nx, bool)
    O = O & ~(clear[None] & xwin[:, None, None])
    tube = sweep(C, rl, B, cx, cy, cz)
    # in front of that, inside the drawn band, the old root goes gradually: only what's further than m(z) from the new
    # tube, m growing from 0 at z_full (cut flat there, the old, fatter root met the new tube in a step: a ring)
    band = np.zeros((ny, nz), bool)
    for nm in ('side', 'side2'):
        Zm, tb, sp = tails[nm]
        band |= lookup(Vs[nm], Zm & ndi.binary_dilation(tb | sp, iterations=4))
    g, mmax = cfg['grade']
    izs = np.nonzero((cz >= z_full - 0.01) & (cz <= z_full + g))[0]
    if len(izs) and xwin.any():
        ixs = np.nonzero(xwin)[0]
        sl3 = (slice(ixs.min(), ixs.max() + 1), slice(None), slice(izs.min(), izs.max() + 1))
        cell = float(cx[1] - cx[0])
        dist = ndi.distance_transform_edt(~tube[sl3]) * cell
        mz = np.clip((cz[sl3[2]] - z_full) / g, 0, 1) * mmax
        cut2 = band[None, :, sl3[2]] & (dist > mz[None, None, :]) & (cz[sl3[2]] >= z_full)[None, None, :]
        O[sl3] &= ~cut2
    # the spikes, from one side drawing: pillows across the ridge (sideways across the tail's heading), base sunk in
    V = Vs[cfg['spikes']]
    Zm, tb, sp = tails[cfg['spikes']]
    Cd = sp.copy()
    for _ in range(cfg['sink']):
        Cd |= np.roll(Cd, 1, 0) & tb
    dt = ndi.distance_transform_edt(np.pad(Cd, 1))[1:-1, 1:-1]
    rad = ndi.maximum_filter(dt, size=cfg['spike_w'])   # (the spikes touch along their bases: each one's own size)
    rr = np.maximum(rad, 1e-6)
    prof_ = np.clip((2 * rr * dt - dt * dt) / (rr * rr), 0, 1) ** 0.25    # (a round pillow, fuller than a semicircle)
    half = np.where(Cd, rad * prof_ * cfg['spike_k'], 0) * V.sx * PX
    ns = int(ndi.label(ndi.binary_erosion(sp, iterations=6))[1])
    hz = lookup(V, half)
    order = np.argsort(C[:, 2])
    ridge = np.interp(cz, C[order, 2], C[order, 0])
    tzz = np.abs(np.interp(cz, C[order, 2], (T_[:, 2] / np.maximum(np.hypot(T_[:, 0], T_[:, 2]), 1e-6))[order]))
    spikes = np.abs(cx[:, None, None] - ridge[None, None, :]) <= hz[None] / np.maximum(tzz, 0.3)[None, None, :]
    spikes &= hz[None] > 0
    O = O | tube | spikes
    # the joint: blurred and cut again inside a soft box round the root (thin slivers go, small hollows fill)
    def win(c, a_, b_, e):
        return np.clip(np.minimum((c - a_) / e, (b_ - c) / e), 0, 1)
    wx = win(cx, x0 - 0.06, x1 + 0.06, 0.03)
    wy = win(cy, YB[nroot] - 0.06, YT[0] + 0.08, 0.03)      # (YB[nroot]: the tail's underside where it leaves the body)
    wz = win(cz, z_full - 0.14, z_full + 0.1, 0.04)
    W3 = wx[:, None, None] * wy[None, :, None] * wz[None, None, :]
    box = W3 > 0
    sl = tuple(slice(int(np.nonzero(box.any(axis=tuple(j for j in range(3) if j != i)))[0].min()),
                     int(np.nonzero(box.any(axis=tuple(j for j in range(3) if j != i)))[0].max()) + 1) for i in range(3))
    sub = O[sl].astype(np.float32)
    bl = ndi.gaussian_filter(sub, cfg['join'])
    fld = W3[sl] * bl + (1 - W3[sl]) * sub
    joined = int((O[sl] != (fld > 0.5)).sum())
    O[sl] = fld > 0.5
    print(f'  tail tube: cleared {int(clear.sum())} side cells across x {x0:.2f}..{x1:.2f}, tube {int(tube.sum())} voxels, '
          f'{ns} spikes {int(spikes.sum())} voxels, joint smoothed ({joined} voxels changed)')
    pic_tail = np.median(rgbF[ndi.binary_erosion(Ftube, iterations=2)], 0) if Ftube.sum() > 50 else None
    STATE[kind] = dict(z_full=z_full, C=C, rl=rl, rv=B, pic=pic_tail)  # (for repaint(): the new tail's texels, its colour)
    if dbg is not None:
        dbg['tail'] = dict(C=C, rl=rl, B=B, P=P, Bt=Bt, Ft=Ft, A=A)
    return O


def membership(st, p, z_full, spike=None):
    """how much each point (final frame) is the new tail's own surface: inside its swept tube (or a spike over its ridge);
    well behind the body anything within the tail's width (the front fit stretched its tip and underside past the
    tube); at the joint the smoothing's fillet within its width — but not up in the spikes' band there (the rump just
    above the root would pass, and took the spikes' orange: a thin line across it)"""
    from scipy.spatial import cKDTree
    C = st['C'] + np.array([0.0, 0.0, z_full - st['z_full']])   # (the build moved the friend in z since: recentre)
    T_, L_, U_ = frames(C)
    _, j = cKDTree(C).query(p)
    d = p - C[j]
    u_ = (d * L_[j]).sum(1) / st['rl'][j]
    w_ = (d * U_[j]).sum(1) / st['rv'][j]
    qn = u_ * u_ + w_ * w_
    sp_ = np.zeros(len(p)) if spike is None else spike
    # a spike by its shape: out past the tube, up on its ridge (the drawing's mask, warped onto a moved surface, left
    # green specks on the spikes and painted the root's back orange where it met the drawn spikes of the back); the
    # bases between spikes stay the tube's green, and only behind the body (its own spikes down the back stay baked)
    lat_sp = np.abs((d * L_[j]).sum(1)) < 0.06
    behind0 = np.clip((z_full - p[:, 2]) / 0.03, 0, 1)

    def ss(x, a_, b_):
        t_ = np.clip((x - a_) / (b_ - a_), 0, 1)
        return t_ * t_ * (3 - 2 * t_)
    # (soft, so the edge between orange and green isn't stair-stepped texel by texel)
    geo_sp = ss(qn, 1.18, 1.42) * ss(w_, 0.45, 0.65) * ss(-np.abs((d * L_[j]).sum(1)), -0.07, -0.05) * behind0
    mem = np.clip((1.45 - qn) / 0.3, 0, 1)
    mem = np.maximum(mem, ((qn > 1.12) & (w_ > 0.55) & lat_sp) * behind0)
    o_ = np.argsort(C[:, 2])
    ridge = np.interp(p[:, 2], C[o_, 2], C[o_, 0])
    tz = np.abs(T_[:, 2]) / np.maximum(np.hypot(T_[:, 0], T_[:, 2]), 1e-6)
    reach = np.interp(p[:, 2], C[o_, 2], (st['rl'] / np.maximum(tz, 0.3))[o_]) + 0.05
    behind = np.clip((z_full - 0.03 - p[:, 2]) / 0.03, 0, 1)
    lat = np.clip((reach - np.abs(p[:, 0] - ridge)) / 0.02, 0, 1)
    mem = np.maximum(mem, behind * lat)
    mem = np.maximum(mem, (sp_ <= 0.5) * (w_ < 0.55) * lat * np.clip((2.6 - qn) / 0.4, 0, 1))
    return mem, C, L_, d, j, geo_sp


def picture_off(kind, v, fw):
    """no game picture on the new tail (fw 0 there): seen from the front its tip past the leg showed the picture, and
    turned, the shader kept the picture on the faces still facing front — a seam across the tail where that stopped and
    the atlas began (user: "꼬리가 여전히 너무 이어지지 않고 이질적"). From the front its outline is still the picture's."""
    st = STATE.get(kind)
    if st is None or 'z_final' not in st:
        return fw
    mem = membership(st, v, st['z_final'])[0]
    out = fw * (1 - mem)
    print(f'  tail: picture taken off {int((mem > 0.5).sum())} tail vertices')
    return out.astype(fw.dtype)


def repaint(M, kind, v, f, vmap, idx, uv, img, bvs, views, k):
    """the tail's texels painted from the two side drawings only, straight across (x): the tail there is the drawing's
    own outline, so each point takes the drawing's colour at its (z, y) — the yellow strip underneath, the green, and
    the orange spikes (always from the drawing they were built from) from every side. The back drawing, which draws
    the tail lower, smeared green over the spikes and the strip. Blended into the bake toward the root."""
    from scipy import ndimage as ndi
    cfg = TAIL[kind]
    res = img.shape[0]
    ft = idx.astype(np.int64)
    P = np.stack([uv[:, 0] * res, (1 - uv[:, 1]) * res], 1)
    fid, bary = M.raster(P, ft, res, res)
    on = fid >= 0
    b = bary[on]
    tri = ft[fid[on]]
    nsm = M.smooth_normals(v, f, its=10)
    p = (b[:, :, None] * v[vmap][tri]).sum(1)
    nrm = (b[:, :, None] * nsm[vmap][tri]).sum(1)
    nrm /= np.maximum(np.linalg.norm(nrm, axis=1), 1e-9)[:, None]
    BV = {bv.name: bv for bv in bvs}
    got, cov = {}, {}
    z_full = []
    for nm in ('side', 'side2'):
        V = View(M, v, f, views, k, kind, nm, cfg[nm]['png'], margin=60)
        Zm, tb, sp = side_tail(V, cfg[nm]['zone'])
        c0 = np.asarray(cfg[nm]['zone'][0], np.float64) - V.off
        a0, _ = V.to_3d(c0[0], c0[1])
        z_full.append(a0 * V.r[2])
        bv = BV[nm]
        q = bv.ip.pix(p)
        if bv.warp is not None:
            q = q + M.sample(np.moveaxis(bv.warp, 0, -1), q)[:, ::-1]
        col_v = (q[:, 0] - V.ox) / V.sx
        row_v = (q[:, 1] - V.oy) / V.sy
        vq = np.stack([col_v, row_v], 1)                  # (view px, pixel centres at +0.5: M.sample's convention)
        # (each colour from its own fabric: the tube's from the tube's pixels, the spikes' from the spikes' — sampled at
        # the edge between them, the orange ran onto the tail's back and the green onto the spikes)
        tP = M.placed(tb.astype(np.float32), bv.rgb.shape[:2], V.ox, V.oy, V.sx, V.sy, cval=0) > 0.5
        sP = M.placed(sp.astype(np.float32), bv.rgb.shape[:2], V.ox, V.oy, V.sx, V.sy, cval=0) > 0.5
        cov[nm] = M.sample((tb | sp).astype(np.float32), vq, cval=0)
        on_sp = M.sample(sp.astype(np.float32), vq, cval=0) > 0.5
        if nm == cfg['spikes']:
            spike = on_sp.astype(np.float32)
        got[nm] = (M.sample(M.bleed(bv.rgb, tP, 2), q), M.sample(M.bleed(bv.rgb, sP, 1), q))   # (tube's, spikes')
    z_full = min(z_full)
    zw = np.clip((z_full + 0.04 - p[:, 2]) / 0.08, 0, 1)   # (a long blend into the bake)
    zw = zw * zw * (3 - 2 * zw)
    zw_raw = zw.copy()
    # only the new tail's own surface (its tube, its spikes): the rump at the same height projects onto the same
    # drawing pixels — painted, it got a thin orange line across it
    st = STATE.get(kind)
    if st is not None:
        st['z_final'] = z_full
        mem, C, L_, d, j, geo_sp = membership(st, p, z_full, spike)
        zw = zw * mem
    # one drawing for the whole tail, both flanks (the projection is straight across, so either flank's (z, y) is the
    # same): the two side drawings are lit from different sides, and taking turns by facing they left light and dark
    # bands across the tail. The other drawing only where the first shows no tail there
    one = cfg['spikes']
    oth = 'side2' if one == 'side' else 'side'
    wsp = geo_sp if st is not None else spike
    for nm in got:
        got[nm] = got[nm][0] * (1 - wsp[:, None]) + got[nm][1] * wsp[:, None]
    spike = wsp.astype(np.float32)
    w1 = np.maximum(cov[one], wsp)                       # (a spike takes its own drawing even off its warped outline)
    w2 = np.where((w1 < 0.5) & (wsp < 0.5), cov[oth], 0)
    tot = w1 + w2
    col = (w1[:, None] * got[one] + w2[:, None] * got[oth]) / np.maximum(tot, 1e-6)[:, None]
    al = zw * np.clip(tot, 0, 1)
    base = img[on]
    # toned to the game picture's own tail (its tip past the leg): from the front the tail no longer shows the picture
    # (picture_off), and the side drawing's green came out darker than the picture's beside the picture's legs
    if st is not None and st.get('pic') is not None:
        tube_t = (al > 0.5) & (spike <= 0.5)
        if tube_t.sum() > 100:
            gain = np.clip(st['pic'] / np.maximum(np.median(col[tube_t], 0), 1e-3), 0.85, 1.3)
            col = np.where((spike <= 0.5)[:, None], np.clip(col * gain[None], 0, 1), col)
            print(f'  tail repaint: toned to the picture\'s tail x{np.round(gain, 3).tolist()}')
    # levelled to the bake round the root: the colour step there (the body's own drawing light) spread along the tail
    # and fading out, so the tail grows out of the body instead of starting at a line
    if st is not None:
        ring = (al > 0.15) & (al < 0.85) & (spike <= 0.5)
        sgn = np.sign((d * L_[j]).sum(1))
        sa = np.linalg.norm(np.diff(C, axis=0), axis=1)
        arc = np.concatenate([[0], np.cumsum(sa)])                  # (along the tail from the root)
        a_root = arc[np.argmin(np.abs(C[:, 2] - z_full))]
        fade = np.clip(1 - (arc[j] - a_root) / cfg['level_len'], 0, 1)
        fade = fade * fade * (3 - 2 * fade)
        for sg in (-1, 1):
            r_ = ring & (sgn == sg)
            if r_.sum() > 30:
                off = np.median(base[r_] - col[r_], 0)
                sel_ = sgn == sg
                col[sel_] += off[None] * fade[sel_, None]
                print(f'  tail repaint: levelled to the body ({"+" if sg > 0 else "-"} side) by {np.round(off, 3).tolist()}')
    img2 = img.copy()
    img2[on] = np.clip(base * (1 - al[:, None]) + col * al[:, None], 0, 1)
    if os.environ.get('TT_DEBUG'):                      # (QA: tail texels the membership turned away, magenta)
        cand = (zw_raw > 0.5) & (np.clip(tot, 0, 1) > 0.5) & (al < 0.5)
        dbgc = img2[on]; dbgc[cand] = (1, 0, 1); img2[on] = dbgc
        print(f'  tail repaint DEBUG: {int(cand.sum())} candidate texels turned away')
    _, (iy, ix) = ndi.distance_transform_edt(~on, return_indices=True)
    print(f'  tail repaint: {int((al > 0.5).sum())} texels from the side drawings ({int(((spike > 0.5) & (al > 0.5)).sum())} on spikes)')
    return img2[iy, ix]
