// Collisions and momentum in Java, the same rules and digits as lib.js.
// The logic returns ids and numbers only: no prose lives here.
import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;

public final class Logic {

    private static final class Bad extends Exception {
        final String code;
        final String param;

        Bad(String code, String param) {
            super(code);
            this.code = code;
            this.param = param;
        }
    }

    private static String num6(double x) {
        long n = (long) Math.floor(Math.abs(x) * 1000000.0 + 0.5);
        String s = Long.toString(n);
        while (s.length() < 7) {
            s = "0" + s;
        }
        s = s.substring(0, s.length() - 6) + "." + s.substring(s.length() - 6);
        return ((x < 0 && n != 0) ? "-" : "") + s;
    }

    private static Double parseNumber(String token) {
        try {
            double v = Double.parseDouble(token);
            return Double.isFinite(v) ? v : null;
        } catch (NumberFormatException error) {
            return null;
        }
    }

    private static double pos(String token, String name) throws Bad {
        Double n = parseNumber(token);
        if (n == null) throw new Bad("ERR_NOT_A_NUMBER", name);
        if (n <= 0.0) throw new Bad("ERR_MASS_POSITIVE", name);
        return n;
    }

    private static double real(String token, String name) throws Bad {
        Double n = parseNumber(token);
        if (n == null) throw new Bad("ERR_NOT_A_NUMBER", name);
        return n;
    }

    private static double momentum(String m, String v) throws Bad {
        return pos(m, "m") * real(v, "v");
    }

    private static double kinetic(String m, String v) throws Bad {
        double mm = pos(m, "m");
        double vv = real(v, "v");
        return 0.5 * mm * vv * vv;
    }

    private static final class Collision {
        String type;
        double v1, v2, pBefore, pAfter, kBefore, kAfter, lost, relBefore, relAfter;
    }

    private static Collision collide(String m1t, String u1t, String m2t, String u2t, String et) throws Bad {
        double m1 = pos(m1t, "m1");
        double m2 = pos(m2t, "m2");
        double u1 = real(u1t, "u1");
        double u2 = real(u2t, "u2");
        double e = (et == null || et.isEmpty()) ? 1.0 : real(et, "e");
        if (e < 0.0 || e > 1.0) throw new Bad("ERR_RESTITUTION_RANGE", "");
        double total = m1 + m2;
        Collision r = new Collision();
        r.v1 = (m1 * u1 + m2 * u2 + m2 * e * (u2 - u1)) / total;
        r.v2 = (m1 * u1 + m2 * u2 + m1 * e * (u1 - u2)) / total;
        r.pBefore = m1 * u1 + m2 * u2;
        r.pAfter = m1 * r.v1 + m2 * r.v2;
        r.kBefore = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2;
        r.kAfter = 0.5 * m1 * r.v1 * r.v1 + 0.5 * m2 * r.v2 * r.v2;
        r.lost = r.kBefore - r.kAfter;
        r.relBefore = u1 - u2;
        r.relAfter = r.v1 - r.v2;
        r.type = Math.abs(e - 1.0) < 1e-12 ? "elastic" : (e == 0.0 ? "perfect" : "partial");
        return r;
    }

    private static final class Recoil {
        double v2, p1, p2, k1, k2;
    }

    private static Recoil recoil(String m1t, String v1t, String m2t) throws Bad {
        double m1 = pos(m1t, "m1");
        double m2 = pos(m2t, "m2");
        double v1 = real(v1t, "v1");
        Recoil r = new Recoil();
        r.v2 = -m1 * v1 / m2;
        r.p1 = m1 * v1;
        r.p2 = -m1 * v1;
        r.k1 = 0.5 * m1 * v1 * v1;
        r.k2 = 0.5 * m1 * v1 * v1 * (m1 / m2);
        return r;
    }

    private static String run(String line) {
        String[] parts = line.trim().split("\\s+");
        try {
            String cmd = parts[0];
            if (cmd.equals("collide")) {
                String e = parts.length > 5 ? parts[5] : "1";
                Collision r = collide(parts[1], parts[2], parts[3], parts[4], e);
                return "OK type=" + r.type + " v1=" + num6(r.v1) + " v2=" + num6(r.v2)
                        + " pBefore=" + num6(r.pBefore) + " pAfter=" + num6(r.pAfter)
                        + " kBefore=" + num6(r.kBefore) + " kAfter=" + num6(r.kAfter)
                        + " lost=" + num6(r.lost) + " relBefore=" + num6(r.relBefore)
                        + " relAfter=" + num6(r.relAfter);
            }
            if (cmd.equals("momentum")) return "OK p=" + num6(momentum(parts[1], parts[2]));
            if (cmd.equals("kinetic")) return "OK k=" + num6(kinetic(parts[1], parts[2]));
            if (cmd.equals("recoil")) {
                Recoil r = recoil(parts[1], parts[2], parts[3]);
                return "OK v2=" + num6(r.v2) + " p1=" + num6(r.p1) + " p2=" + num6(r.p2)
                        + " k1=" + num6(r.k1) + " k2=" + num6(r.k2);
            }
            throw new Bad("ERR_UNKNOWN_COMMAND", cmd);
        } catch (Bad error) {
            return "ERROR " + error.code + " " + (error.param.isEmpty() ? "-" : error.param);
        } catch (ArrayIndexOutOfBoundsException error) {
            return "ERROR ERR_NOT_A_NUMBER -";
        }
    }

    public static void main(String[] args) throws IOException {
        if (args.length > 0) {
            System.out.println(run(String.join(" ", args)));
            return;
        }
        BufferedReader in = new BufferedReader(new InputStreamReader(System.in));
        String line;
        while ((line = in.readLine()) != null) {
            if (line.trim().isEmpty()) continue;
            System.out.println(run(line));
        }
    }
}
