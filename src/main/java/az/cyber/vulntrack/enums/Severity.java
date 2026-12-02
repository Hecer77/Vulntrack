package az.cyber.vulntrack.enums;

public enum Severity {
    INFO,
    LOW,
    MEDIUM,
    HIGH,
    CRITICAL;

    public boolean equalsIgnoreCase(String critical) {
        return false;
    }
}
