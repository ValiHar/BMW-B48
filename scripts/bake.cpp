#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <cstdlib>
#include <vector>
using namespace std;
struct Vec {
  float x, y, z;
  float operator[](int a) const { return a == 0 ? x : a == 1 ? y : z; }
  Vec operator+(Vec b) const { return {x + b.x, y + b.y, z + b.z}; }
  Vec operator-(Vec b) const { return {x - b.x, y - b.y, z - b.z}; }
  Vec operator*(float f) const { return {x * f, y * f, z * f}; }
  float dot(Vec b) const { return x * b.x + y * b.y + z * b.z; }
  Vec cross(Vec b) const {
    return {y * b.z - z * b.y, z * b.x - x * b.z, x * b.y - y * b.x};
  }
  Vec unit() const { return *this * (1.f / sqrtf(dot(*this) + 1e-14f)); }
};
Vec minv(Vec a, Vec b) { return {min(a.x, b.x), min(a.y, b.y), min(a.z, b.z)}; }
Vec maxv(Vec a, Vec b) { return {max(a.x, b.x), max(a.y, b.y), max(a.z, b.z)}; }
struct Face {
  Vec a, b, c, m;
};
struct Node {
  Vec mi = {1e7, 1e7, 1e7}, ma = {-1e7, -1e7, -1e7};
  int l = -1, r = -1, i, j;
};
vector<Face> fs;
vector<Node> ns;
int build(int i, int j) {
  int k = ns.size();
  Node n;
  n.i = i;
  n.j = j;
  ns.push_back(n);
  for (int p = i; p < j; ++p) {
    Face f = fs[p];
    n.mi = minv(n.mi, minv(f.a, minv(f.a + f.b, f.a + f.c)));
    n.ma = maxv(n.ma, maxv(f.a, maxv(f.a + f.b, f.a + f.c)));
  }
  if (j - i > 7) {
    Vec d = n.ma - n.mi;
    int a = d.y > d.x ? 1 : 0;
    if (d.z > d[a])
      a = 2;
    int m = (i + j) / 2;
    nth_element(
        fs.begin() + i, fs.begin() + m, fs.begin() + j,
        [=](const Face &a1, const Face &b) { return a1.m[a] < b.m[a]; });
    n.l = build(i, m);
    n.r = build(m, j);
  }
  ns[k] = n;
  return k;
}
void hit(int k, Vec o, Vec d, Vec inv, float &limit) {
  const auto &n = ns[k];
  float lo = .03, hi = limit;
  for (int a = 0; a < 3; ++a) {
    float t = (n.mi[a] - o[a]) * inv[a], u = (n.ma[a] - o[a]) * inv[a];
    lo = max(lo, min(t, u));
    hi = min(hi, max(t, u));
  }
  if (lo > hi)
    return;
  if (n.l >= 0) {
    hit(n.l, o, d, inv, limit);
    hit(n.r, o, d, inv, limit);
    return;
  }
  for (int j = n.i; j < n.j; j++) {
    auto &f = fs[j];
    Vec p = d.cross(f.c);
    float det = f.b.dot(p);
    if (abs(det) < 1e-8)
      continue;
    Vec b = o - f.a;
    float u = b.dot(p) / det;
    if (u < 0 || u > 1)
      continue;
    Vec q = b.cross(f.b);
    float v = q.dot(d) / det;
    if (v < 0 || u + v > 1)
      continue;
    float t = q.dot(f.c) / det;
    if (t > .03 && t < limit)
      limit = t;
  }
}
int main() {
  uint32_t v, t;
  while (fread(&v, 4, 1, stdin) == 1) {
    fread(&t, 4, 1, stdin);
    vector<Vec> p(v), n(v);
    fread(p.data(), 12, v, stdin);
    fread(n.data(), 12, v, stdin);
    fs.clear();
    ns.clear();
    for (int i = 0; i < t; i++) {
      unsigned is[3];
      fread(is, 4, 3, stdin);
      Vec a = p[is[0]], b = p[is[1]], c = p[is[2]];
      fs.push_back({a, b - a, c - a, (a + b + c) * .33333333f});
    }
    build(0, fs.size());
    vector<unsigned char> oc(v);
#pragma omp parallel for schedule(dynamic, 128)
    for (int i = 0; i < v; i++) {
      Vec z = n[i], o = p[i] + z * .24f,
          x = z.cross(abs(z.y) < .96 ? Vec{0, 1, 0} : Vec{1, 0, 0}).unit(),
          y = z.cross(x);
      float occlusion = 0;
      const int sm = 44;
      for (int j = 0; j < sm; j++) {
        float phi = 2.39996323f * j, r2 = (j + .5f) / sm;
        Vec dir =
            (x * cosf(phi) + y * sinf(phi)) * sqrtf(r2) + z * sqrtf(1 - r2);
        Vec inv = {1 / (dir.x + 1e-17f), 1 / (dir.y + 1e-17f),
                   1 / (dir.z + 1e-17f)};
        float lim = 72;
        hit(0, o, dir, inv, lim);
        if (lim < 72)
          occlusion += (1 - lim / 72) / (1 + .026 * lim);
      }
      oc[i] = roundf(255 * powf(1 - .8f * occlusion / sm, 1.3));
    }
    fwrite(oc.data(), 1, v, stdout);
  }
}
