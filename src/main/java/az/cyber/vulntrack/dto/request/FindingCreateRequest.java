package az.cyber.vulntrack.dto.request;

import az.cyber.vulntrack.enums.FindingStatus;
import az.cyber.vulntrack.enums.Severity;
import lombok.Data;

@Data
public class FindingCreateRequest {
    public FindingStatus getStatus;
 private String title;
     private String description;
     private Severity severity;
      private String cwe;
      private Double cvssScore;
      private FindingStatus status;
      private String evidence;

}
