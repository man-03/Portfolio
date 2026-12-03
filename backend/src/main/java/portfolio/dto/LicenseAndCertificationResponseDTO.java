package portfolio.dto;

public class LicenseAndCertificationResponseDTO {
	
    private Long id;
    private String name;
    private String issuingOrganisation;
    private Short startMonth;
    private Short startYear;
    private Short endMonth;
    private Short endYear;
    private String credentialId;
    private Long certificateAssetId;
    private Long orgLogoAssetId;

    public LicenseAndCertificationResponseDTO() {

    }

    public LicenseAndCertificationResponseDTO(Long id, String name,
            String issuingOrganisation,
            Short startMonth, Short startYear,
            Short endMonth, Short endYear,
            String credentialId, Long certificateAssetId,
            Long orgLogoAssetId) {

        this.id = id;
        this.name = name;
        this.issuingOrganisation = issuingOrganisation;
        this.startMonth = startMonth;
        this.startYear = startYear;
        this.endMonth = endMonth;
        this.endYear = endYear;
        this.credentialId = credentialId;
        this.certificateAssetId = certificateAssetId;
        this.orgLogoAssetId = orgLogoAssetId;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getIssuingOrganisation() {
        return issuingOrganisation;
    }

    public void setIssuingOrganisation(String issuingOrganisation) {
        this.issuingOrganisation = issuingOrganisation;
    }

    public Short getStartMonth() {
        return startMonth;
    }

    public void setStartMonth(Short startMonth) {
        this.startMonth = startMonth;
    }

    public Short getStartYear() {
        return startYear;
    }

    public void setStartYear(Short startYear) {
        this.startYear = startYear;
    }

    public Short getEndMonth() {
        return endMonth;
    }

    public void setEndMonth(Short endMonth) {
        this.endMonth = endMonth;
    }

    public Short getEndYear() {
        return endYear;
    }

    public void setEndYear(Short endYear) {
        this.endYear = endYear;
    }

    public String getCredentialId() {
        return credentialId;
    }

    public void setCredentialId(String credentialId) {
        this.credentialId = credentialId;
    }

    public Long getCertificateAssetId() {
        return certificateAssetId;
    }

    public void setCertificateAssetId(Long certificateAssetId) {
        this.certificateAssetId = certificateAssetId;
    }

    public Long getOrgLogoAssetId() {
        return orgLogoAssetId;
    }

    public void setOrgLogoAssetId(Long orgLogoAssetId) {
        this.orgLogoAssetId = orgLogoAssetId;
    }

    @Override
    public String toString() {
        return "LicenseAndCertificationResponseDTO [id=" + id +
                ", name=" + name +
                ", issuingOrganisation=" + issuingOrganisation +
                ", startMonth=" + startMonth +
                ", startYear=" + startYear +
                ", endMonth=" + endMonth +
                ", endYear=" + endYear +
                ", credentialId=" + credentialId +
                ", certificateAssetId=" + certificateAssetId +
                ", orgLogoAssetId=" + orgLogoAssetId + "]";
    }
}
