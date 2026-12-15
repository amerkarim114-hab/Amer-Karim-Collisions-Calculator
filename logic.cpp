// Collisions and momentum in C++, the same rules and digits as lib.js.
// The logic returns ids and numbers only: no prose lives here.
#include <cmath>
#include <cstddef>
#include <iostream>
#include <sstream>
#include <stdexcept>
#include <string>
#include <vector>

namespace {

struct Bad {
    std::string code;
    std::string param;
};

std::string num6(double x) {
    long long n = static_cast<long long>(std::floor(std::fabs(x) * 1000000.0 + 0.5));
    std::string s = std::to_string(n);
    if (s.size() < 7) s.insert(0, 7 - s.size(), '0');
    s = s.substr(0, s.size() - 6) + "." + s.substr(s.size() - 6);
    return ((x < 0 && n != 0) ? "-" : "") + s;
}

bool parseNumber(const std::string& token, double& out) {
    try {
        std::size_t used = 0;
        const double v = std::stod(token, &used);
        if (used != token.size() || !std::isfinite(v)) return false;
        out = v;
        return true;
    } catch (const std::exception&) {
        return false;
    }
}

double pos(const std::string& token, const std::string& name) {
    double n = 0.0;
    if (!parseNumber(token, n)) throw Bad{"ERR_NOT_A_NUMBER", name};
    if (n <= 0.0) throw Bad{"ERR_MASS_POSITIVE", name};
    return n;
}

double real(const std::string& token, const std::string& name) {
    double n = 0.0;
    if (!parseNumber(token, n)) throw Bad{"ERR_NOT_A_NUMBER", name};
    return n;
}

double momentum(const std::string& m, const std::string& v) {
    return pos(m, "m") * real(v, "v");
}

double kinetic(const std::string& m, const std::string& v) {
    const double mm = pos(m, "m"), vv = real(v, "v");
    return 0.5 * mm * vv * vv;
}

struct Collision {
    std::string type;
    double v1 = 0, v2 = 0, pBefore = 0, pAfter = 0, kBefore = 0, kAfter = 0, lost = 0, relBefore = 0, relAfter = 0;
};

Collision collide(const std::string& m1t, const std::string& u1t, const std::string& m2t,
                  const std::string& u2t, const std::string& et) {
    const double m1 = pos(m1t, "m1");
    const double m2 = pos(m2t, "m2");
    const double u1 = real(u1t, "u1");
    const double u2 = real(u2t, "u2");
    const double e = (et.empty()) ? 1.0 : real(et, "e");
    if (e < 0.0 || e > 1.0) throw Bad{"ERR_RESTITUTION_RANGE", ""};
    const double total = m1 + m2;
    Collision r;
    r.v1 = (m1 * u1 + m2 * u2 + m2 * e * (u2 - u1)) / total;
    r.v2 = (m1 * u1 + m2 * u2 + m1 * e * (u1 - u2)) / total;
    r.pBefore = m1 * u1 + m2 * u2;
    r.pAfter = m1 * r.v1 + m2 * r.v2;
    r.kBefore = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2;
    r.kAfter = 0.5 * m1 * r.v1 * r.v1 + 0.5 * m2 * r.v2 * r.v2;
    r.lost = r.kBefore - r.kAfter;
    r.relBefore = u1 - u2;
    r.relAfter = r.v1 - r.v2;
    r.type = (std::fabs(e - 1.0) < 1e-12) ? "elastic" : (e == 0.0 ? "perfect" : "partial");
    return r;
}

struct Recoil {
    double v2 = 0, p1 = 0, p2 = 0, k1 = 0, k2 = 0;
};

Recoil recoil(const std::string& m1t, const std::string& v1t, const std::string& m2t) {
    const double m1 = pos(m1t, "m1");
    const double m2 = pos(m2t, "m2");
    const double v1 = real(v1t, "v1");
    Recoil r;
    r.v2 = -m1 * v1 / m2;
    r.p1 = m1 * v1;
    r.p2 = -m1 * v1;
    r.k1 = 0.5 * m1 * v1 * v1;
    r.k2 = 0.5 * m1 * v1 * v1 * (m1 / m2);
    return r;
}

std::vector<std::string> split(const std::string& line) {
    std::istringstream in(line);
    std::vector<std::string> parts;
    std::string token;
    while (in >> token) parts.push_back(token);
    return parts;
}

std::string run(const std::string& line) {
    const std::vector<std::string> parts = split(line);
    if (parts.empty()) return "";
    const std::string& cmd = parts[0];
    try {
        if (cmd == "collide") {
            const std::string e = parts.size() > 5 ? parts[5] : "1";
            const Collision r = collide(parts.at(1), parts.at(2), parts.at(3), parts.at(4), e);
            return "OK type=" + r.type + " v1=" + num6(r.v1) + " v2=" + num6(r.v2)
                 + " pBefore=" + num6(r.pBefore) + " pAfter=" + num6(r.pAfter)
                 + " kBefore=" + num6(r.kBefore) + " kAfter=" + num6(r.kAfter)
                 + " lost=" + num6(r.lost) + " relBefore=" + num6(r.relBefore) + " relAfter=" + num6(r.relAfter);
        }
        if (cmd == "momentum") return "OK p=" + num6(momentum(parts.at(1), parts.at(2)));
        if (cmd == "kinetic") return "OK k=" + num6(kinetic(parts.at(1), parts.at(2)));
        if (cmd == "recoil") {
            const Recoil r = recoil(parts.at(1), parts.at(2), parts.at(3));
            return "OK v2=" + num6(r.v2) + " p1=" + num6(r.p1) + " p2=" + num6(r.p2)
                 + " k1=" + num6(r.k1) + " k2=" + num6(r.k2);
        }
        throw Bad{"ERR_UNKNOWN_COMMAND", cmd};
    } catch (const Bad& error) {
        return "ERROR " + error.code + " " + (error.param.empty() ? "-" : error.param);
    } catch (const std::exception&) {
        return "ERROR ERR_NOT_A_NUMBER -";
    }
}

}  // namespace

int main(int argc, char** argv) {
    if (argc > 1) {
        std::string joined;
        for (int i = 1; i < argc; ++i) {
            if (i > 1) joined += " ";
            joined += argv[i];
        }
        const std::string out = run(joined);
        if (!out.empty()) std::cout << out << "\n";
        return 0;
    }
    std::string line;
    while (std::getline(std::cin, line)) {
        if (line.find_first_not_of(" \t\r\n") == std::string::npos) continue;
        const std::string out = run(line);
        if (!out.empty()) std::cout << out << "\n";
    }
    return 0;
}
