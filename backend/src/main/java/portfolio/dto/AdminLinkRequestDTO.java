package portfolio.dto;

public class AdminLinkRequestDTO {

    private Long platformLogoAssetId;
    private String url;

    public AdminLinkRequestDTO() {

    }

    public AdminLinkRequestDTO(Long platformLogoAssetId, String url) {
        this.platformLogoAssetId = platformLogoAssetId;
        this.url = url;
    }

    public Long getPlatformLogoAssetId() {
        return platformLogoAssetId;
    }

    public void setPlatformLogoAssetId(Long platformLogoAssetId) {
        this.platformLogoAssetId = platformLogoAssetId;
    }

    public String getUrl() {
        return url;
    }

    public void setUrl(String url) {
        this.url = url;
    }

    @Override
    public String toString() {
        return "AdminLinksRequestDTO [platformLogoAssetId=" + platformLogoAssetId +
                ", url=" + url + "]";
    }
}
